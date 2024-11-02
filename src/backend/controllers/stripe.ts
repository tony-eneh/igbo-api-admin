import { NextFunction, Response } from 'express';
import { Connection } from 'mongoose';
import { IGBO_API_EDITOR_PLATFORM_ROOT, STRIPE_SECRET_KEY } from 'src/backend/config';
import {
  getBillingAccountByStripeIdHelper,
  getBillingAccountByUserHelper,
} from 'src/backend/controllers/billingAccounts';
import {
  deleteSubscriptionHelper,
  postSubscriptionHelper,
  putSubscriptionHelper,
} from 'src/backend/controllers/subscriptions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import Stripe from 'stripe';

export const stripe = new Stripe(STRIPE_SECRET_KEY);

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Redirect links to open Stripe checkout session
 */
export const createCheckoutSession = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response | void> => {
  const { mongooseConnection, user } = req;
  const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });

  try {
    const prices = await stripe.prices.list({
      product: req.body.productId,
      expand: ['data.product'],
    });

    const session = await stripe.checkout.sessions.create({
      billing_address_collection: 'auto',
      line_items: [
        {
          price: prices.data[0].id,
          quantity: 1,
        },
      ],
      customer: billingAccount.toJSON().stripeId,
      mode: 'subscription',
      success_url: `${IGBO_API_EDITOR_PLATFORM_ROOT}/#/profile?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${IGBO_API_EDITOR_PLATFORM_ROOT}/#/profile?canceled=true`,
    });

    return res.send({ url: session.url });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Redirect links to open Stripe portal session
 */
export const createPortalSession = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response | void> => {
  const { mongooseConnection, user } = req;
  const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: billingAccount.toJSON().stripeId,
      return_url: `${IGBO_API_EDITOR_PLATFORM_ROOT}/#/profile`,
    });

    return res.send({ url: session.url });
  } catch (err) {
    return next(err);
  }
};

const handleCustomerSubscriptionCreated = async ({
  mongooseConnection,
  createdSubscription,
}: {
  mongooseConnection: Connection;
  createdSubscription: Stripe.Subscription;
}) => {
  const billingAccount = await getBillingAccountByStripeIdHelper({
    mongooseConnection,
    stripeId: createdSubscription.customer.toString(),
  });
  const body = {
    billingAccountId: billingAccount.id,
    subscriptionId: createdSubscription.id,
    productId: createdSubscription.items.data[0].plan.product as StripeProductEnum,
    status: createdSubscription.status,
    cancelAtPeriodEnd: createdSubscription.cancel_at_period_end,
    currentPeriodEnd: createdSubscription.current_period_end,
    isDiscounted: createdSubscription.discounts.length >= 1,
    price: createdSubscription.items.data[0].price.unit_amount,
  };
  return postSubscriptionHelper({ mongooseConnection, body });
};

const handleCustomerSubscriptionDeleted = ({
  mongooseConnection,
  deletedSubscription,
}: {
  mongooseConnection: Connection;
  deletedSubscription: Stripe.Subscription;
}) => deleteSubscriptionHelper({ mongooseConnection, subscriptionId: deletedSubscription.id });

const handleCustomerSubscriptionPaused = ({
  mongooseConnection,
  pausedSubscription,
}: {
  mongooseConnection: Connection;
  pausedSubscription: Stripe.Subscription;
}) => {
  const body = {
    status: pausedSubscription.status,
  };
  return putSubscriptionHelper({ mongooseConnection, subscriptionId: pausedSubscription.id, body });
};

const handleCustomerSubscriptionResumed = ({
  mongooseConnection,
  resumedSubscription,
}: {
  mongooseConnection: Connection;
  resumedSubscription: Stripe.Subscription;
}) => {
  const body = {
    status: resumedSubscription.status,
  };
  return putSubscriptionHelper({ mongooseConnection, subscriptionId: resumedSubscription.id, body });
};

const handleCustomerSubscriptionUpdated = ({
  mongooseConnection,
  updatedSubscription,
}: {
  mongooseConnection: Connection;
  updatedSubscription: Stripe.Subscription;
}) => {
  const body = {
    productId: updatedSubscription.items.data[0].plan.product as StripeProductEnum,
    status: updatedSubscription.status,
    cancelAtPeriodEnd: updatedSubscription.cancel_at_period_end,
    currentPeriodEnd: updatedSubscription.current_period_end,
    isDiscounted: updatedSubscription.discounts.length >= 1,
    price: updatedSubscription.items.data[0].price.unit_amount,
  };
  return putSubscriptionHelper({ mongooseConnection, subscriptionId: updatedSubscription.id, body });
};

export const handleWebhookEvents = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  const { mongooseConnection, body: event } = req;

  try {
    switch (event.type) {
      case 'customer.subscription.created':
        await handleCustomerSubscriptionCreated({
          mongooseConnection,
          createdSubscription: event.data.object,
        });
        break;
      case 'customer.subscription.deleted':
        await handleCustomerSubscriptionDeleted({
          mongooseConnection,
          deletedSubscription: event.data.object,
        });
        break;
      case 'customer.subscription.paused':
        await handleCustomerSubscriptionPaused({
          mongooseConnection,
          pausedSubscription: event.data.object,
        });
        break;
      case 'customer.subscription.resumed':
        await handleCustomerSubscriptionResumed({
          mongooseConnection,
          resumedSubscription: event.data.object,
        });
        break;
      case 'customer.subscription.updated':
        await handleCustomerSubscriptionUpdated({
          mongooseConnection,
          updatedSubscription: event.data.object,
        });
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
        break;
    }
  } catch (err) {
    return next(err);
  }

  return res.send({ success: true });
};

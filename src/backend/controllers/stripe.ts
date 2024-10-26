import { Response, NextFunction } from 'express';
import Stripe from 'stripe';
import { STRIPE_SECRET_KEY, IGBO_API_EDITOR_PLATFORM_ROOT } from 'src/backend/config';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { getBillingAccountByUserHelper } from 'src/backend/controllers/billingAccounts';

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

import { NextFunction, Response } from 'express';
import { assign, pick } from 'lodash';
import { Connection } from 'mongoose';
import { stripe } from 'src/backend/controllers/stripe';
import { getSubscriptionByBillingAccountHelper } from 'src/backend/controllers/subscriptions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { billingAccountSchema } from 'src/backend/models/BillingAccount';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

/**
 *
 * @param param0
 * @returns Billing account associated with the user's Stripe Id
 */
export const getBillingAccountByStripeIdHelper = async ({
  mongooseConnection,
  stripeId,
}: {
  mongooseConnection: Connection;
  stripeId: string;
}): Promise<Interfaces.BillingAccount> => {
  const BillingAccount = mongooseConnection.model('BillingAccount', billingAccountSchema);

  return BillingAccount.findOne({ stripeId });
};

/**
 *
 * @param param0
 * @returns Billing account associated with the user
 */
export const getBillingAccountByUserHelper = async ({
  mongooseConnection,
  uid,
}: {
  mongooseConnection: Connection;
  uid: string;
}): Promise<Interfaces.BillingAccount> => {
  const BillingAccount = mongooseConnection.model('BillingAccount', billingAccountSchema);

  return BillingAccount.findOne({ firebaseId: uid });
};

/**
 *
 * @param param0
 * @returns Billing account including Stripe information
 */
export const getPopulatedBillingAccountByUserHelper = async ({
  mongooseConnection,
  uid,
}: {
  mongooseConnection: Connection;
  uid: string;
}): Promise<Interfaces.OutgoingBillingAccount> => {
  console.time(`getPopulatedBillingAccountByUserHelper - Fetching billing account for ${uid}`);
  const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid });
  console.timeEnd(`getPopulatedBillingAccountByUserHelper - Fetching billing account for ${uid}`);

  if (!billingAccount) {
    return null;
  }

  console.time(`getPopulatedBillingAccountByUserHelper - Fetching subscription by billing account for ${uid}`);
  const subscription = (await getSubscriptionByBillingAccountHelper({
    mongooseConnection,
    billingAccountId: billingAccount.id,
  })) || {
    toJSON: () => ({
      productId: StripeProductEnum.UNSPECIFIED,
      status: 'incomplete',
      cancelAtPeriodEnd: 0,
      currentPeriodEnd: 0,
      isDiscounted: false,
      price: 0,
    }),
  };
  console.time(`getPopulatedBillingAccountByUserHelper - Fetching subscription by billing account for ${uid}`);

  const outgoingBillingAccount: Interfaces.OutgoingBillingAccount = {
    ...assign(billingAccount.toJSON()),
    ...assign(
      pick(subscription.toJSON(), [
        'productId',
        'status',
        'cancelAtPeriodEnd',
        'currentPeriodEnd',
        'isDiscounted',
        'price',
      ]),
    ),
  };

  return outgoingBillingAccount;
};

export const postBillingAccountHelper = async ({
  mongooseConnection,
  uid,
  displayName,
  email,
}: {
  mongooseConnection: Connection;
  uid: string;
  displayName: string;
  email: string;
}): Promise<Interfaces.BillingAccount> => {
  const BillingAccount = mongooseConnection.model('BillingAccount', billingAccountSchema);

  const stripeCustomer = await stripe.customers.create({
    name: displayName,
    email,
  });

  const billingAccount = new BillingAccount({
    firebaseId: uid,
    stripeId: stripeCustomer.id,
  });

  return billingAccount.save();
};

/**
 * Gets a BillingAccount with the current user
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns BillingAccount
 */
export const getBillingAccount = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ project: Interfaces.OutgoingBillingAccount }> | void> => {
  try {
    const { mongooseConnection, user } = req;

    console.time(`getBillingAccount - Fetching populated billing account for ${user.uid}`);
    let billingAccount = await getPopulatedBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });
    console.timeEnd(`getBillingAccount - Fetching populated billing account for ${user.uid}`);

    if (!billingAccount) {
      const newBillingAccount = await postBillingAccountHelper({
        mongooseConnection,
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
      });

      billingAccount = {
        ...assign(newBillingAccount.toJSON()),
        subscriptionId: '',
        productId: StripeProductEnum.UNSPECIFIED,
        status: 'incomplete',
        cancelAtPeriodEnd: false,
        currentPeriodEnd: 0,
        isDiscounted: false,
        price: 0,
      };
    }
    return res.send({ billingAccount });
  } catch (err) {
    return next(err);
  }
};

/**
 * Retrieves up to ten payment invoices for the current Stripe customer
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Up to ten payment invoices
 */
export const getBillingHistory = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ project: Interfaces.BillingHistory[] }> | void> => {
  try {
    const { mongooseConnection, user } = req;
    const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });

    const invoices = await stripe.invoices.list({
      customer: billingAccount.toJSON().stripeId,
      limit: 10,
    });

    return res.send({
      billingHistory: invoices.data.map((invoice) => ({
        total: invoice.total,
        amountPaid: invoice.amount_paid,
        status: invoice.status,
        paid: invoice.paid,
        periodEnd: invoice.period_end,
      })),
    });
  } catch (err) {
    return next(err);
  }
};

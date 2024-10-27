import { Connection } from 'mongoose';
import { Response, NextFunction } from 'express';
import { assign } from 'lodash';
import { billingAccountSchema } from 'src/backend/models/BillingAccount';
import { stripe } from 'src/backend/controllers/stripe';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';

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
  const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid });

  if (!billingAccount) {
    return null;
  }

  const subscriptions = await stripe.subscriptions.list({
    customer: billingAccount.toJSON().stripeId,
    limit: 1,
  });

  const outgoingBillingAccount: Interfaces.OutgoingBillingAccount = {
    ...assign(billingAccount.toJSON()),
    productId: '',
    isActive: false,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: null,
  };

  const firstSubscription = subscriptions.data[0];
  if (Boolean(firstSubscription)) {
    outgoingBillingAccount.productId = firstSubscription.items.data[0].plan.product as string;
    outgoingBillingAccount.isActive = firstSubscription.items.data[0].plan.active;
    outgoingBillingAccount.cancelAtPeriodEnd = firstSubscription.cancel_at_period_end;
    outgoingBillingAccount.currentPeriodEnd = firstSubscription.current_period_end;
  }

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

    let billingAccount = await getPopulatedBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });

    if (!billingAccount) {
      const newBillingAccount = await postBillingAccountHelper({
        mongooseConnection,
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
      });

      billingAccount = {
        ...assign(newBillingAccount.toJSON()),
        productId: '',
        isActive: false,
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

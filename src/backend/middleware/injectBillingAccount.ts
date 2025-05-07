import { NextFunction, Response } from 'express';
import { getBillingAccountByUserHelper } from 'src/backend/controllers/billingAccounts';
import { getSubscriptionByBillingAccountHelper } from 'src/backend/controllers/subscriptions';
import { EditorRequest } from 'src/backend/controllers/utils/interfaces/requestInterfaces';

const injectBillingAccount = async (req: EditorRequest, res: Response, next: NextFunction): Promise<void> => {
  const { mongooseConnection, user } = req;

  const billingAccount = await getBillingAccountByUserHelper({ mongooseConnection, uid: user.uid });
  if (!billingAccount) {
    return next();
  }
  const subscription = await getSubscriptionByBillingAccountHelper({
    mongooseConnection,
    billingAccountId: billingAccount.id,
  });

  req.billingAccount = {
    id: billingAccount.id,
    firebaseId: billingAccount.firebaseId,
    stripeId: billingAccount.stripeId,
    productId: subscription?.productId,
    status: subscription?.status,
    cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd,
    currentPeriodEnd: subscription?.currentPeriodEnd,
    isDiscounted: subscription?.isDiscounted,
    price: subscription?.price,
  };
  return next();
};

export default injectBillingAccount;

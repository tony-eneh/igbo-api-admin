import { NextFunction, Response } from 'express';
import { EditorRequest } from 'src/backend/controllers/utils/interfaces/requestInterfaces';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

const billingAuthorization =
  (productIds: StripeProductEnum[]) =>
  (req: EditorRequest, res: Response, next: NextFunction): Promise<void> | void => {
    const { billingAccount } = req;
    if (!productIds.includes(billingAccount.productId)) {
      res
        .status(404)
        .send({ message: 'You are not subscribed to the correct plan to access this feature. Please upgrade.' });
      return;
    }

    if (productIds.includes(billingAccount.productId) && billingAccount.status !== 'active') {
      res
        .status(404)
        .send({ message: 'Your subscription plan is currently not active. Please address this and try again.' });
      return;
    }

    next();
  };

export default billingAuthorization;

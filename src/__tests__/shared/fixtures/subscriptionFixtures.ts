import { cloneDeep } from 'lodash';
import { SubscriptionData } from 'src/backend/controllers/utils/interfaces';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

export const subscriptionFixture = (data?: Partial<SubscriptionData>): SubscriptionData => ({
  id: '',
  billingAccountId: 'billingAccountId',
  subscriptionId: 'subscriptionId',
  productId: StripeProductEnum.PRO,
  status: 'active',
  cancelAtPeriodEnd: false,
  currentPeriodEnd: 0,
  isDiscounted: false,
  price: 10,
  ...cloneDeep(data),
});

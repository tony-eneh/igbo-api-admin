import { Document, Types } from 'mongoose';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import Stripe from 'stripe';

export interface SubscriptionData {
  id: Types.ObjectId | string;
  subscriptionId: string;
  billingAccountId: Types.ObjectId | string;
  productId: StripeProductEnum;
  status: Stripe.Subscription.Status;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number | undefined;
  isDiscounted: boolean;
  price: number;
}

export interface Subscription extends Document<SubscriptionData, any, SubscriptionData> {}

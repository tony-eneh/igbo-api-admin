import { Document, Types } from 'mongoose';
import { SubscriptionData } from 'src/backend/controllers/utils/interfaces/subscriptionInterfaces';
import Stripe from 'stripe';

export interface BillingAccountData {
  id: Types.ObjectId | string;
  firebaseId: string;
  stripeId: string;
}

export interface OutgoingBillingAccount
  extends BillingAccountData,
    Pick<
      SubscriptionData,
      'productId' | 'status' | 'cancelAtPeriodEnd' | 'currentPeriodEnd' | 'isDiscounted' | 'price'
    > {}

export interface BillingHistory {
  total: number;
  amountPaid: number;
  status: Stripe.Invoice.Status;
  paid: number;
  periodEnd: number;
}

export interface BillingAccount extends Document<BillingAccountData, any, BillingAccountData> {}

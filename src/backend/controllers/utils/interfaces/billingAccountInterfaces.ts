import { Document, Types } from 'mongoose';
import Stripe from 'stripe';

export interface BillingAccountData {
  id: Types.ObjectId | string;
  firebaseId: string;
  stripeId: string;
}

export interface OutgoingBillingAccount extends BillingAccountData {
  productId: string;
  isActive: boolean;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number;
}

export interface BillingHistory {
  total: number;
  amountPaid: number;
  status: Stripe.Invoice.Status;
  paid: number;
  periodEnd: number;
}

export interface BillingAccount extends Document<BillingAccountData, any, BillingAccountData> {}

import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';

const { Schema } = mongoose;

export const billingAccountSchema = new Schema(
  {
    firebaseId: { type: String, required: true, index: true },
    stripeId: { type: String, required: true, index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(billingAccountSchema);

mongoose.model('BillingAccount', billingAccountSchema);

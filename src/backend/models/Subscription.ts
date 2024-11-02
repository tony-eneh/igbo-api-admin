import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

const { Types, Schema } = mongoose;

export const subscriptionSchema = new Schema(
  {
    billingAccountId: { type: Types.ObjectId, ref: 'BillingAccount', required: true, index: true },
    subscriptionId: { type: String, required: true, index: true },
    productId: {
      type: String,
      enum: Object.values(StripeProductEnum),
      required: true,
    },
    status: { type: String, required: true },
    cancelAtPeriodEnd: { type: Boolean },
    currentPeriodEnd: { type: Number },
    isDiscounted: { type: Boolean },
    price: { type: Number },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(subscriptionSchema);

mongoose.model('Subscription', subscriptionSchema);

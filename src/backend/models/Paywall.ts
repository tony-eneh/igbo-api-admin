import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';

const { Types, Schema } = mongoose;

export const paywallSchema = new Schema(
  {
    totalExampleSuggestions: { type: Number, default: 0 },
    totalExamples: { type: Number, default: 0 },
    totalAudioPronunciations: { type: Number, default: 0 },
    totalBytes: { type: Number, default: 0 },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true, index: true },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);

toJSONPlugin(paywallSchema);

mongoose.model('Paywall', paywallSchema);

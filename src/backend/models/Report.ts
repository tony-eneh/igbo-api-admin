import mongoose, { Schema, Types } from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from './plugins';

export const reportSchema = new Schema(
  {
    reason: { type: String, required: true },
    reporter: { type: String, required: true },
    url: { type: String, default: '' },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true, index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(reportSchema);

mongoose.model('Report', reportSchema);

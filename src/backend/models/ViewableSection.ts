import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from './plugins';

const { Schema, Types } = mongoose;

export const viewableSectionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    creatorId: { type: String, required: true, index: true },
    projectId: { type: Types.ObjectId, ref: 'Project', index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(viewableSectionSchema);

mongoose.model('ViewableSection', viewableSectionSchema);

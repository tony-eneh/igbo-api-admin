import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import PurposeType from 'src/backend/shared/constants/PurposeType';

const { Schema, Types } = mongoose;

export const relationalDataSourceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    product: { type: String, enum: DataSourceProductType, required: true },
    purpose: { type: String, enum: PurposeType, required: true },
    uri: { type: String, required: true },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);

toJSONPlugin(relationalDataSourceSchema);

mongoose.model('RelationalDataSource', relationalDataSourceSchema);

import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import PurposeType from 'src/backend/shared/constants/PurposeType';

const { Schema, Types } = mongoose;

export const objectDataSourceSchema = new Schema(
  {
    id: { type: Types.ObjectId },
    product: { type: String, enum: DataSourceProductType, required: true },
    purpose: { type: String, enum: PurposeType, required: true },
    uri: { type: String, required: true },
    region: { type: String, required: true },
    bucket: { type: String, required: true },
    accessKey: { type: String, required: true },
    secretAccessKey: { type: String, required: true },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);

toJSONPlugin(objectDataSourceSchema);

mongoose.model('ObjectDataSource', objectDataSourceSchema);

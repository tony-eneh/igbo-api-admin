import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

const { Schema, Types } = mongoose;

export const objectDataSourceSchema = new Schema(
  {
    id: { type: Types.ObjectId },
    title: { type: String, required: true },
    product: { type: String, enum: DataSourceProductType, required: true, default: DataSourceProductType.S3 },
    purpose: { type: String, enum: DataSourcePurposeType, required: true, default: DataSourcePurposeType.HOSTING },
    region: { type: String, required: true },
    bucket: { type: String, required: true },
    accessKey: { type: String, required: true },
    secretAccessKey: { type: String, required: true },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
    selected: { type: Boolean, required: true, default: false },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);

toJSONPlugin(objectDataSourceSchema);

mongoose.model('ObjectDataSource', objectDataSourceSchema);

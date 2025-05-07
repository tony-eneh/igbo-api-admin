import mongoose from 'mongoose';
import { toJSONPlugin, toObjectPlugin } from 'src/backend/models/plugins';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

const { Schema, Types } = mongoose;

export const relationalDataSourceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    product: { type: String, enum: DataSourceProductType, required: true, default: DataSourceProductType.POSTGRESQL },
    purpose: { type: String, enum: DataSourcePurposeType, required: true, default: DataSourcePurposeType.HOSTING },
    uri: { type: String, required: true },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
    selected: { type: Boolean, required: true, default: false },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);

toJSONPlugin(relationalDataSourceSchema);

mongoose.model('RelationalDataSource', relationalDataSourceSchema);

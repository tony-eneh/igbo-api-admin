import { Types } from 'mongoose';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

export interface ObjectDataSource {
  _id: Types.ObjectId;
  id: Types.ObjectId | string;
  product: DataSourceProductType;
  purpose: DataSourcePurposeType;
  uri: string;
  region: string;
  bucket: string;
  accessKey: string;
  secretAccessKey: string;
  projectId: string;
}

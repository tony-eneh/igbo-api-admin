import { Types } from 'mongoose';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import PurposeType from 'src/backend/shared/constants/PurposeType';

export interface ObjectDataSource {
  _id: Types.ObjectId;
  id: Types.ObjectId | string;
  product: DataSourceProductType;
  purpose: PurposeType;
  uri: string;
  region: string;
  bucket: string;
  accessKey: string;
  secretAccessKey: string;
  projectId: string;
}

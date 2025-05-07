import { Types } from 'mongoose';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

export interface ObjectDataSource {
  _id: Types.ObjectId;
  id: Types.ObjectId | string;
  title: string;
  product: DataSourceProductType;
  purpose: DataSourcePurposeType;
  region: string;
  bucket: string;
  accessKey: string;
  secretAccessKey: string;
  projectId: string;
  selected: boolean;
}

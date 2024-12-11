import { Types } from 'mongoose';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import PurposeType from 'src/backend/shared/constants/PurposeType';

export interface RelationalDataSource {
  _id: Types.ObjectId;
  id: Types.ObjectId | string;
  title: string;
  product: DataSourceProductType;
  purpose: PurposeType;
  uri: string;
  projectId: string;
}

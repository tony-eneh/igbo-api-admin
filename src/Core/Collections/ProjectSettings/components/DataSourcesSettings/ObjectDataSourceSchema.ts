import Joi from 'joi';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

export const ObjectDataSourceSchema = Joi.object().keys({
  title: Joi.string().required(),
  product: Joi.alternatives(...Object.values(DataSourceProductType)).required(),
  purpose: Joi.alternatives(...Object.values(DataSourcePurposeType)).required(),
  region: Joi.string().required(),
  bucket: Joi.string().required(),
  accessKey: Joi.string().required(),
  secretAccessKey: Joi.string().required(),
});

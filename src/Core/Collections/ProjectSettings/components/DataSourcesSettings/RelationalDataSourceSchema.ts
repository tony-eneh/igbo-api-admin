import Joi from 'joi';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

export const RelationalDataSourceSchema = Joi.object().keys({
  title: Joi.string().required(),
  product: Joi.alternatives(...Object.values(DataSourceProductType)).required(),
  purpose: Joi.alternatives(...Object.values(DataSourcePurposeType)).required(),
  uri: Joi.string().required(),
});

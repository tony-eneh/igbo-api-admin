import { NextFunction, Response } from 'express';
import Joi from 'joi';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';

export const relationalDataSourceSchema = Joi.object().keys({
  title: Joi.string().required(),
  product: Joi.alternatives(...Object.values(DataSourceProductType)).required(),
  purpose: Joi.alternatives(...Object.values(DataSourcePurposeType)).required(),
  uri: Joi.string().required(),
});

export default async (req: Interfaces.EditorRequest, res: Response, next: NextFunction): Promise<Response | void> => {
  const { body: finalData } = req;

  try {
    await relationalDataSourceSchema.validateAsync(finalData, { abortEarly: false });
    return next();
  } catch (err) {
    res.status(400);
    if (err.details) {
      const errorMessage = err.details.map(({ message }) => message).join('. ');
      return res.send({ error: errorMessage });
    }
    return res.send({ error: err.message });
  }
};

import { NextFunction, Response } from 'express';
import Joi from 'joi';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import UserRoles from 'src/backend/shared/constants/UserRoles';

export const memberInviteSchema = Joi.object().keys({
  emails: Joi.array().min(1).items(Joi.string().required()),
  role: Joi.alternatives().try(...Object.values(UserRoles)),
  viewableSectionIds: Joi.array().min(0).items(Joi.string()),
});

export default async (req: Interfaces.EditorRequest, res: Response, next: NextFunction): Promise<Response | void> => {
  const { body: finalData } = req;

  try {
    await memberInviteSchema.validateAsync(finalData, { abortEarly: false });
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

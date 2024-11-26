import { NextFunction, Response } from 'express';
import Joi from 'joi';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';

export const exampleSuggestionAudioSchema = Joi.array()
  .min(1)
  .items(
    Joi.object({
      source: Joi.object({
        language: Joi.alternatives(...Object.values(LanguageEnum)),
        pronunciations: Joi.array()
          .min(1)
          .max(1)
          .items(
            Joi.object({
              audio: Joi.string(),
            }),
          ),
        text: Joi.string().allow('').optional(),
      }),
    }),
  );

export default async (req: Interfaces.EditorRequest, res: Response, next: NextFunction): Promise<Response | void> => {
  const { body: finalData } = req;

  try {
    await exampleSuggestionAudioSchema.validateAsync(finalData, { abortEarly: false });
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

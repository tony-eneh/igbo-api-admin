import { NextFunction, Response } from 'express';
import Joi from 'joi';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';

export const exampleSuggestionTranscriptionSchema = Joi.array()
  .min(1)
  .items(
    Joi.object({
      id: Joi.string(),
      source: Joi.object({
        text: Joi.string(),
      }),
    }),
  );

export default async (req: Interfaces.EditorRequest, res: Response, next: NextFunction): Promise<Response | void> => {
  const { body: finalData } = req;

  try {
    await exampleSuggestionTranscriptionSchema.validateAsync(finalData, { abortEarly: false });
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

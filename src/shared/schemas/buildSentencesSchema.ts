import Joi from 'joi';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';

export const bulkSentencesSchema = Joi.array().items(
  Joi.object({
    source: {
      language: Joi.alternatives(...Object.values(LanguageEnum)),
      text: Joi.string().required(),
    },
    translations: Joi.array()
      .min(0)
      .items(
        Joi.object({
          language: Joi.alternatives(...Object.values(LanguageEnum)),
          text: Joi.string().required(),
        }),
      )
      .optional(),
  }),
);

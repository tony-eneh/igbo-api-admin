/* eslint-disable max-len */
import Joi from 'joi';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';

export const bulkSentencesSchema = Joi.object().keys({
  sentences: Joi.array().items(
    Joi.object().keys({
      source: {
        language: Joi.alternatives(...Object.values(LanguageEnum)),
        text: Joi.string().required().messages({
          'string.empty':
            '"text" cannot be an empty field. Either provide a value or remove the object containing the "text" field.',
        }),
        pronunciations: Joi.array()
          .items(
            Joi.object({
              audio: Joi.string().required().messages({
                'string.empty':
                  '"audio" cannot be an empty field. Either provide a value or remove the object containing the "audio" field.',
              }),
            }),
          )
          .optional(),
      },
      translations: Joi.array()
        .min(0)
        .items(
          Joi.object({
            language: Joi.alternatives(...Object.values(LanguageEnum)),
            text: Joi.string().required().messages({
              'string.empty':
                '"text" cannot be an empty field. Either provide a value or remove the object containing the "text" field.',
            }),
            pronunciations: Joi.array()
              .items(
                Joi.object({
                  audio: Joi.string().required().messages({
                    'string.empty':
                      '"audio" cannot be an empty field. Either provide a value or remove the object containing the "audio" field.',
                  }),
                }),
              )
              .optional(),
          }),
        )
        .optional(),
    }),
  ),
  viewableSectionIds: Joi.array().min(0).items(Joi.string()),
});

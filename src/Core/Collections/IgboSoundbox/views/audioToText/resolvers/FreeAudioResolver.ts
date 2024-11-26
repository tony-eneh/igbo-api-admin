import { joiResolver } from '@hookform/resolvers/joi';
import Joi from 'joi';
import { TranslationFormSchema } from 'src/shared/components/views/components/ExampleEditForm/ExampleEditFormResolver';

const schema = Joi.object({
  examples: Joi.array()
    .min(1)
    .items(
      Joi.object({
        source: TranslationFormSchema.concat(Joi.object({ text: Joi.string().allow('') })).required(),
      }),
    ),
});

const resolver = (): any => ({
  resolver: joiResolver(schema),
});

export default resolver;

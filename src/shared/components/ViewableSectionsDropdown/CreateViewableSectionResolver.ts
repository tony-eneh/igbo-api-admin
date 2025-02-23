import { joiResolver } from '@hookform/resolvers/joi';
import Joi from 'joi';

const schema = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow('').optional(),
});

const resolver = (): any => ({
  resolver: joiResolver(schema),
});

export default resolver;

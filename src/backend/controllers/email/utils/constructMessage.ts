import { compact, map } from 'lodash';
import { API_FROM_EMAIL } from 'src/backend/config';
import * as Interfaces from '../../utils/interfaces';

/* Builds the message object that will help send the email */
const constructMessage = (messageFields: Interfaces.EmailMessage): Interfaces.ConstructedMessage => ({
  ...messageFields,
  from: { email: API_FROM_EMAIL, name: 'Sabbi' },
  to: compact(messageFields.to),
  reply_to: { email: API_FROM_EMAIL, name: 'Sabbi' },
  personalizations: map(messageFields.to, (to) => ({ to: [{ email: to }] })),
});

export default constructMessage;

import { defineString } from 'firebase-functions/params';

export const { CI, NODE_ENV, PORT = 8080 } = process.env;
export const isProduction = NODE_ENV === 'production' || NODE_ENV === 'production';
export const isJest = false;
export const isTest = false;
export const isTesting = isJest || isTest;
export const isDevelopment = NODE_ENV === 'development' || isTesting;
export const isAWSProduction = isProduction;

// Igbo API
export const IGBO_API_ROOT =
  !isTesting && isProduction ? 'https://www.igboapi.com/api/v1' : 'http://localhost:8080/api/v1';

// Sabbi
export const IGBO_API_EDITOR_PLATFORM_ROOT =
  !isTesting && isProduction ? 'https://editor.igboapi.com' : 'http://localhost:3030';

// SendGrid API
export const SENDGRID_API_KEY = defineString('SENDGRID_API_KEY').value();
export const MERGED_SUGGESTION_TEMPLATE = defineString('SENDGRID_MERGED_SUGGESTION_TEMPLATE').value();
export const REJECTED_SUGGESTION_TEMPLATE = defineString('SENDGRID_REJECTED_SUGGESTION_TEMPLATE').value();
export const MERGED_STATS_TEMPLATE = defineString('SENDGRID_MERGED_STATS_TEMPLATE').value();
export const SUGGESTIONS_REVIEW_REMINDER_TEMPLATE = defineString(
  'SENDGRID_SUGGESTIONS_REVIEW_REMINDER_TEMPLATE',
).value();
export const NEW_USER_NOTIFICATION_TEMPLATE = defineString('SENDGRID_NEW_USER_NOTIFICATION_TEMPLATE').value();
export const UPDATED_ROLE_NOTIFICATION = defineString('SENDGRID_UPDATED_ROLE_NOTIFICATION').value();
export const DOCUMENT_DELETION_REQUEST_NOTIFICATION = defineString(
  'SENDGRID_DOCUMENT_DELETION_REQUEST_NOTIFICATION',
).value();
export const DOCUMENT_UPDATE_NOTIFICATION = defineString('SENDGRID_DOCUMENT_UPDATE_NOTIFICATION').value();
export const DOCUMENT_REPORT_NOTIFICATION = defineString('SENDGRID_DOCUMENT_REPORT_NOTIFICATION').value();
export const REPORT_USER_NOTIFICATION = defineString('SENDGRID_REPORT_USER_NOTIFICATION').value();
export const AUDIO_PRONUNCIATION_DELETION_NOTIFICATION = defineString(
  'SENDGRID_AUDIO_PRONUNCIATION_DELETION_NOTIFICATION',
).value();
export const DATASET_EXPORT = defineString('SENDGRID_DATASET_EXPORT').value();
export const MEMBER_INVITE = defineString('SENDGRID_MEMBER_INVITE').value();
export const MEMBER_ACCEPTED_INVITE = defineString('SENDGRID_MEMBER_ACCEPTED_INVITE').value();
export const API_FROM_EMAIL = defineString('SENDGRID_SENDER_EMAIL').value() || 'api_from_email@nkowaokwu.com';
export const NKOWAOKWU_FROM_EMAIL =
  defineString('SENDGRID_SENDER_EMAIL').value() || 'nkowaokwu_from_email@nkowaokwu.com';

// AWS
export const AWS_ACCESS_KEY = defineString('AWS_ACCESS_KEY').value();
export const AWS_SECRET_ACCESS_KEY = defineString('AWS_SECRET_ACCESS_KEY').value();
export const AWS_BUCKET = defineString('AWS_BUCKET').value();
export const AWS_REGION = defineString('AWS_REGION').value();

export const EXPRESS_PORT = 5002;

export const DICTIONARY_APP_URL = 'https://nkowaokwu.com';

// Database
const DB_NAME = 'igbo_api';
const TEST_DB_NAME = 'test_igbo_api';
export const MONGO_HOST = '127.0.0.1';
export const MONGO_ROOT = `mongodb://${MONGO_HOST}:27017`;
export const TEST_MONGO_URI = `${MONGO_ROOT}/${TEST_DB_NAME}`;
export const LOCAL_MONGO_URI = `${MONGO_ROOT}/${DB_NAME}`;
export const PROD_MONGO_URI = defineString('MONGO_URI').value();

const PROD_CORS_ORIGINS = [
  /nkowaokwu.com$/,
  /\.igboapi\.com$/,
  /igbo-api-admin.web.app$/,
  /igbo-api-admin-staging.web.app$/,
];

/* Prevents non-approved cross-origin sites from accessing certain routes */
export const CORS_CONFIG = {
  origin: CI || NODE_ENV === 'development' ? true : PROD_CORS_ORIGINS,
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
};

/* Editor guides */
export const IGBO_API_VOLUNTEER_HOME_BASE =
  'https://www.notion.so/Igbo-API-Volunteer-Home-Base-7e54a6f2603c402bbd3ed109eaf4ff58';
export const WORD_CHECKLIST_URL = 'https://www.notion.so/Word-Edit-Checklist-6786e201c6ef4a1ca5f46fa9b1516552';

/* This is the MAIN_KEY that grants the platform unlimited access to using the Igbo API */
export const GET_MAIN_KEY = (): string => {
  if (NODE_ENV === 'production') {
    return defineString('MAIN_KEY').value();
  }
  return CI || NODE_ENV !== 'production' ? 'main_key' : defineString('MAIN_KEY').value();
};
export const IGBO_API_PROJECT_ID = '66de0ffee848d30f37403402';

// Twitter API
export const TWITTER_CLIENT_ID = defineString('TWITTER_CLIENT_ID').value();
export const TWITTER_CLIENT_SECRET = defineString('TWITTER_CLIENT_SECRET').value();
export const TWITTER_APP_URL = 'https://twitter.com/nkowaokwu/status';

// Twitter (Twit)
export const TWITTER_CONSUMER_KEY = defineString('TWITTER_CONSUMER_KEY').value();
export const TWITTER_CONSUMER_SECRET = defineString('TWITTER_CONSUMER_SECRET').value();
export const TWITTER_ACCESS_TOKEN = defineString('TWITTER_ACCESS_TOKEN').value();
export const TWITTER_ACCESS_TOKEN_SECRET = defineString('TWITTER_TOKEN_SECRET').value();

// Stripe
export const STRIPE_SECRET_KEY =
  defineString('STRIPE_SECRET_KEY').value() || 'sk_test_hpwuITjteocLizB8Afq7H3cV00FEEViC1s';

// Audio
// export const BYTES_TO_SECONDS = 43800;
export const BYTES_TO_SECONDS = 43200;

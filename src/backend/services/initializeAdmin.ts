/* eslint-disable global-require */
import * as admin from 'firebase-admin';
import { LOCAL_MONGO_URI, PROD_MONGO_URI, TEST_MONGO_URI } from 'src/backend/config';

const isProduction = process.env.NODE_ENV === 'production';

export const MONGO_URI =
  process.env.NODE_ENV === 'test'
    ? TEST_MONGO_URI
    : !isProduction
    ? LOCAL_MONGO_URI
    : isProduction
    ? PROD_MONGO_URI
    : LOCAL_MONGO_URI;

export const initializedAdminApp = isProduction
  ? admin.initializeApp({ projectId: 'igbo-api-admin' })
  : admin.initializeApp({ projectId: 'igbo-api-admin-staging' });

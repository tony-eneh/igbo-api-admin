import express from 'express';
import { getBillingAccount, getBillingHistory } from 'src/backend/controllers/billingAccounts';
import { createCheckoutSession, createPortalSession, handleWebhookEvents } from 'src/backend/controllers/stripe';
import Collection from 'src/shared/constants/Collection';

const billingAccountRouter = express.Router();

// Billing Account
billingAccountRouter.get(`/${Collection.BILLING_ACCOUNTS}`, getBillingAccount);
billingAccountRouter.get(`/${Collection.BILLING_ACCOUNTS}/history`, getBillingHistory);

// Stripe
billingAccountRouter.post('/create-checkout-session', createCheckoutSession);
billingAccountRouter.post('/create-portal-session', createPortalSession);
billingAccountRouter.post('/events', handleWebhookEvents);

export default billingAccountRouter;

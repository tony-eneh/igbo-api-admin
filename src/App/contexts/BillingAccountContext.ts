import React from 'react';

export const DEFAULT_BILLING_ACCOUNT = {
  id: '',
  firebaseId: '',
  stripeId: '',
  productId: '',
  isActive: false,
  cancelAtPeriodEnd: false,
  currentPeriodEnd: 0,
  triggerRefetch: (): null => null,
};

export const BillingAccountContext = React.createContext(DEFAULT_BILLING_ACCOUNT);

import React from 'react';

export const DEFAULT_BILLING_ACCOUNT = {
  id: '',
  firebaseId: '',
  stripeId: '',
  isActive: false,
  cancelAtPeriodEnd: false,
  currentPeriodEnd: 0,
  productId: '',
  status: 'incomplete',
  price: 0,
  isDiscounted: false,
  triggerRefetch: (): null => null,
};

export const BillingAccountContext = React.createContext(DEFAULT_BILLING_ACCOUNT);

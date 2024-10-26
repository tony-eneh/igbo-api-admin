import React from 'react';
import { BillingAccountContext } from 'src/App/contexts/BillingAccountContext';
import { OutgoingBillingAccount } from 'src/backend/controllers/utils/interfaces';

const useBillingAccount = (): OutgoingBillingAccount & { triggerRefetch: () => void } =>
  React.useContext<OutgoingBillingAccount & { triggerRefetch: () => void }>(BillingAccountContext);

export default useBillingAccount;

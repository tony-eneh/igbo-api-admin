import { getAuth, onAuthStateChanged } from '@firebase/auth';
import React, { useEffect, useState } from 'react';
import { BillingAccountContext, DEFAULT_BILLING_ACCOUNT } from 'src/App/contexts/BillingAccountContext';
import { BillingAccountData } from 'src/backend/controllers/utils/interfaces';
import { getUserBillingAccount } from 'src/shared/UserAPI';

const auth = getAuth();

export const BillingAccountProvider = ({ children }: React.PropsWithChildren): React.ReactElement => {
  const [currentBillingAccount, setCurrentBillingAccount] = useState<BillingAccountData | null>(null);

  const refetch = async () => {
    // Get user's billing account
    const userBillingAccount = await getUserBillingAccount();

    setCurrentBillingAccount(userBillingAccount);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await refetch();
      } else {
        window.location.hash = '#/login';
      }
    });

    return unsubscribe;
  }, []);

  return (
    <BillingAccountContext.Provider
      value={{ ...(currentBillingAccount ?? DEFAULT_BILLING_ACCOUNT), triggerRefetch: refetch }}
    >
      {children}
    </BillingAccountContext.Provider>
  );
};

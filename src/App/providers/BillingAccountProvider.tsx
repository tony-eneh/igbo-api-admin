import React, { useState, useEffect } from 'react';
import { noop } from 'lodash';
import { getAuth, onAuthStateChanged } from '@firebase/auth';
import Loading from 'src/Core/Loading';
import { BillingAccountContext, DEFAULT_BILLING_ACCOUNT } from 'src/App/contexts/BillingAccountContext';
import { BillingAccountData } from 'src/backend/controllers/utils/interfaces';
import { getUserBillingAccount } from 'src/shared/UserAPI';

const auth = getAuth();

export const BillingAccountProvider = ({ children }: React.PropsWithChildren): React.ReactElement => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentBillingAccount, setCurrentBillingAccount] = useState<BillingAccountData | null>(null);

  const refetch = async () => {
    // Get user's billing account
    const userBillingAccount = await getUserBillingAccount();

    setCurrentBillingAccount(userBillingAccount);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsLoading(true);
        try {
          await refetch();
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <BillingAccountContext.Provider
      value={{ ...(currentBillingAccount ?? DEFAULT_BILLING_ACCOUNT), triggerRefetch: refetch }}
    >
      {isLoading ? <Loading setPermissions={noop} /> : children}
    </BillingAccountContext.Provider>
  );
};

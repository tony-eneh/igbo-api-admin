import React, { ReactElement, useState, useEffect } from 'react';
import { getAuth } from 'firebase/auth';
import UserStat from 'src/Core/Dashboard/components/UserStat';
import AccountSettings from 'src/Core/Dashboard/components/AccountSettings';
import ContactSupport from 'src/Core/Dashboard/components/ContactSupport';
import Settings from 'src/Core/Layout/components/Settings';
import { getUserProfile } from 'src/shared/UserAPI';
import { UserProfile } from 'src/backend/controllers/utils/interfaces';
import Billing from 'src/Core/Dashboard/components/Billing';
import useUserProjectPermission from 'src/hooks/useUserProjectPermission';

const auth = getAuth();
const Profile = (): ReactElement => {
  const [user, setUser] = useState<UserProfile>(null);
  const userProjectPermission = useUserProjectPermission();

  useEffect(() => {
    (async () => {
      const fetchedUser = await getUserProfile(auth.currentUser?.uid);
      setUser(fetchedUser);
    })();
  }, []);

  const tabLabels = ['General', 'Account', 'Billing', 'Support'];
  const tabPanels = [
    user ? <UserStat user={user} /> : null,
    user ? <AccountSettings user={user} triggerRefetch={userProjectPermission.triggerRefetch} /> : null,
    user ? <Billing /> : null,
    <ContactSupport />,
  ];

  return <Settings title="Profile" tabLabels={tabLabels} tabPanels={tabPanels} />;
};

export default Profile;

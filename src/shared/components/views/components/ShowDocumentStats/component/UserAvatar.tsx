import { Avatar, Link, Spinner } from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import { getUserProfile } from 'src/shared/UserAPI';

const UserAvatar = ({
  user,
  uid,
}: {
  user?: { email: string; photoURL: string; displayName: string };
  uid?: string;
}): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const [fetchedUser, setFetchedUser] = useState(user);

  useEffect(() => {
    (async () => {
      try {
        if ((!user?.email || !user?.displayName) && uid) {
          setIsLoading(true);
          const dbUser = await getUserProfile(uid);
          setFetchedUser(dbUser);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return fetchedUser?.email && fetchedUser?.displayName ? (
    <Link href={`mailto:${fetchedUser?.email || ''}`} style={{ textWrap: 'nowrap' }}>
      <Avatar size="xs" src={fetchedUser?.photoURL} name="" mr={1} />
      {fetchedUser?.displayName || 'Unavailable name'}
    </Link>
  ) : isLoading ? (
    <Spinner size="xs" />
  ) : null;
};

export default UserAvatar;

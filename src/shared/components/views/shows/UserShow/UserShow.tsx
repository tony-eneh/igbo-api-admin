import { Box, Skeleton } from '@chakra-ui/react';
import { noop } from 'lodash';
import React, { ReactElement, useEffect, useState } from 'react';
import { ShowProps, useShowController } from 'react-admin';
import { UserProfile } from 'src/backend/controllers/utils/interfaces';
import GenderEnum from 'src/backend/shared/constants/GenderEnum';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import UserStat from 'src/Core/Dashboard/components/UserStat';

const DEFAULT_USER_RECORD = {
  displayName: '',
  photoURL: '',
  email: '',
  uid: '',
  age: null,
  createdAt: null,
  updatedAt: null,
  dialects: [],
  firebaseId: '',
  gender: GenderEnum.UNSPECIFIED,
  providerId: null,
  phoneNumber: '',
  referralCode: '',
  toJSON: noop,
  id: '',
  role: UserRoles.USER,
  editingGroup: '',
};

const UserShow = (props: ShowProps): ReactElement => {
  const [isLoading, setIsLoading] = useState(true);
  const showProps = useShowController(props);
  const { record } = showProps;
  const user = (record || DEFAULT_USER_RECORD) as UserProfile;

  useEffect(() => {
    if (user?.uid) {
      setIsLoading(false);
    }
  }, [user]);

  return (
    <Skeleton isLoaded={!isLoading} minHeight="100vh">
      <Box className="bg-white shadow-sm px-4">{user.uid && !isLoading ? <UserStat user={user} /> : null}</Box>
    </Skeleton>
  );
};

export default UserShow;

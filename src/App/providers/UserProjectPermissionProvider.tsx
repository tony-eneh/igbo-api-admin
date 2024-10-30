import { getAuth } from 'firebase/auth';
import { noop } from 'lodash';
import React, { useEffect, useState } from 'react';
import {
  DEFAULT_USER_PROJECT_PERMISSION,
  UserProjectPermissionContext,
} from 'src/App/contexts/UserProjectPermissionContext';
import { UserProjectPermission } from 'src/backend/controllers/utils/interfaces';
import PlatformAdminUids from 'src/backend/shared/constants/PlatformAdminUids';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import Loading from 'src/Core/Loading';
import useProject from 'src/hooks/useProject';
import LocalStorageKeys from 'src/shared/constants/LocalStorageKeys';
import { getUserProjectPermission } from 'src/shared/ProjectAPI';

const auth = getAuth();
export const UserProjectPermissionProvider = ({ children }: React.PropsWithChildren): React.ReactElement => {
  const [isLoading, setIsLoading] = useState(true);
  const [userProjectPermission, setUserProjectPermission] = useState<UserProjectPermission | null>(null);
  const project = useProject();
  const isPlatformAdmin = PlatformAdminUids.includes(auth.currentUser?.uid);

  // Waits for project to be fetched to avoid duplicating UserProjectPermission object for user
  const refetch = async () => {
    if (project) {
      const currentUserProjectPermission = await getUserProjectPermission();
      setUserProjectPermission(currentUserProjectPermission);
      localStorage.setItem(
        LocalStorageKeys.PERMISSIONS,
        isPlatformAdmin ? UserRoles.PLATFORM_ADMIN : currentUserProjectPermission.role,
      );
    }
  };

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        await refetch();
      } finally {
        setIsLoading(false);
      }
    })();
  }, [project]);

  return (
    <UserProjectPermissionContext.Provider
      value={{ ...(userProjectPermission ?? DEFAULT_USER_PROJECT_PERMISSION), triggerRefetch: refetch }}
    >
      {isLoading ? <Loading setPermissions={noop} /> : children}
    </UserProjectPermissionContext.Provider>
  );
};

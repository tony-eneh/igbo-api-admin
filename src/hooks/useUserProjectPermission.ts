import React from 'react';
import { UserProjectPermissionContext } from 'src/App/contexts/UserProjectPermissionContext';
import { UserProjectPermission } from 'src/backend/controllers/utils/interfaces';

const useUserProjectPermission = (): UserProjectPermission & { triggerRefetch: () => void } =>
  React.useContext<UserProjectPermission & { triggerRefetch: () => void }>(UserProjectPermissionContext);

export default useUserProjectPermission;

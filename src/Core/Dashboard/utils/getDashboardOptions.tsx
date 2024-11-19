import { compact } from 'lodash';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { DataEntryFlowOption } from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import { getAdminOptions } from 'src/Core/Dashboard/utils/getAdminOptions';
import { getCrowdsourcingOptions } from 'src/Core/Dashboard/utils/getCrowdsourcingOptions';
import { getEditingOptions } from 'src/Core/Dashboard/utils/getEditingOptions';
import { getUserOptions } from 'src/Core/Dashboard/utils/getUserOptions';
import useProject from 'src/hooks/useProject';

export const getDashboardOptions = ({
  permissions,
  isIgboAPIProject,
  showSelfIdentify,
}: {
  permissions: { permissions?: { role: UserRoles } };
  isIgboAPIProject: boolean;
  showSelfIdentify: boolean;
}): DataEntryFlowOption[] => {
  if (!permissions.permissions?.role) return [];
  const project = useProject();

  const options = getUserOptions({ showSelfIdentify });

  switch (permissions.permissions.role) {
    case UserRoles.ADMIN:
      return compact(getAdminOptions().concat(getEditingOptions({ isIgboAPIProject })));
    case UserRoles.MERGER:
    case UserRoles.EDITOR:
      return compact(getEditingOptions({ isIgboAPIProject }));
    default:
      return compact(options.concat(getCrowdsourcingOptions({ types: project.types || [], showSelfIdentify })));
  }
};

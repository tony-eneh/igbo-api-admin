import { ProjectData } from 'src/backend/controllers/utils/interfaces';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { DataEntryFlowOptionGroup } from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import { getCrowdsourcingOptions } from 'src/Core/Dashboard/utils/getCrowdsourcingOptions';
import { getEditingOptions } from 'src/Core/Dashboard/utils/getEditingOptions';
import { getUserOptions } from 'src/Core/Dashboard/utils/getUserOptions';

export const getDashboardOptions = ({
  project,
  permissions,
  isIgboAPIProject,
  showSelfIdentify,
}: {
  project: ProjectData;
  permissions: { permissions?: { role: UserRoles } };
  isIgboAPIProject: boolean;
  showSelfIdentify: boolean;
}): DataEntryFlowOptionGroup[] => {
  if (!permissions.permissions?.role) return [];

  const options = getUserOptions({ showSelfIdentify });

  if (!project.types.length) {
    throw new Error('No project type has been selected. Please go to your Project settings to select a project type.');
  }

  switch (permissions.permissions.role) {
    case UserRoles.PLATFORM_ADMIN:
    case UserRoles.ADMIN:
    case UserRoles.MERGER:
    case UserRoles.EDITOR:
      return [
        {
          title: 'Project tasks',
          description: 'These are general tasks only available to project admins and managers.',
          options: getEditingOptions({ isIgboAPIProject }),
        },
      ];
    default:
      return [...options, ...getCrowdsourcingOptions({ types: project.types || [], showSelfIdentify })];
  }
};

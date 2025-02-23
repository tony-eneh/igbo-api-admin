import React, { ReactElement, useEffect, useState } from 'react';
import { AdminContext, AdminUI, Resource } from 'react-admin';
import { Route } from 'react-router';
import OnboardingManager from 'src/App/managers/OnboardingManager';
import { BillingAccountProvider } from 'src/App/providers/BillingAccountProvider';
import { ProjectProvider } from 'src/App/providers/ProjectProvider';
import { UserProjectPermissionProvider } from 'src/App/providers/UserProjectPermissionProvider';
import { ViewableSectionProvider } from 'src/App/providers/ViewableSectionsProvider';
import { getCustomRouteObjects, getResourceObjects, SidebarResource } from 'src/App/Resources';
import { ProjectData } from 'src/backend/controllers/utils/interfaces';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import { Dashboard, Error, Layout, Loading } from 'src/Core';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import useProject from 'src/hooks/useProject';
import Login from 'src/Login';
import authProvider from 'src/utils/authProvider';
import dataProvider from 'src/utils/dataProvider';
import Theme from './Theme';

export const getResourceRoutes = ({
  project,
  permissions,
  isIgboAPIProject,
}: {
  project: ProjectData;
  permissions: { role: UserRoles };
  isIgboAPIProject: boolean;
}): SidebarResource[] =>
  getResourceObjects(permissions).filter(
    (resource) =>
      resource.isPublic ||
      isIgboAPIProject ||
      (!isIgboAPIProject &&
        resource.generalProject &&
        Boolean(
          !resource.projectTypes.length || project.types.filter((type) => resource.projectTypes.includes(type)).length,
        )),
  );

const Resources = () => {
  const [permissions, setPermissions] = useState<{ role: UserRoles }>({ role: UserRoles.USER });
  const project = useProject();
  const isIgboAPIProject = useIsIgboAPIProject();
  const rawResources = getResourceRoutes({ project, isIgboAPIProject, permissions });

  const resources = rawResources.map((resource) => <Resource key={resource.name} {...resource} />);

  const customRoutes = getCustomRouteObjects()
    .filter((resource) => isIgboAPIProject || (!isIgboAPIProject && resource.generalProject))
    .map((customRoute) => <Route key={customRoute.path} {...customRoute} />);

  useEffect(() => {
    setPermissions({ role: localStorage.getItem('igbo-api-admin-permissions') as UserRoles });
  }, []);

  return (
    <AdminContext dataProvider={dataProvider} authProvider={authProvider}>
      <AdminUI
        layout={(props) => <Layout {...props} error={Error} />}
        dashboard={Dashboard}
        loginPage={Login}
        loading={Loading}
        theme={Theme}
        customRoutes={customRoutes}
      >
        {resources}
      </AdminUI>
    </AdminContext>
  );
};

const IgboAPIAdmin = (): ReactElement => (
  <BillingAccountProvider>
    <ProjectProvider>
      <UserProjectPermissionProvider>
        <OnboardingManager>
          <ViewableSectionProvider>
            <Resources />
          </ViewableSectionProvider>
        </OnboardingManager>
      </UserProjectPermissionProvider>
    </ProjectProvider>
  </BillingAccountProvider>
);

export default IgboAPIAdmin;

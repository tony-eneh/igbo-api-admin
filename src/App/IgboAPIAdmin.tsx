import React, { memo, ReactElement, useState } from 'react';
import { AdminContext, AdminUI, Resource, usePermissions } from 'react-admin';
import { Route } from 'react-router-dom';
import { BillingAccountProvider } from 'src/App/providers/BillingAccountProvider';
import { ProjectProvider } from 'src/App/providers/ProjectProvider';
import { UserProjectPermissionProvider } from 'src/App/providers/UserProjectPermissionProvider';
import { Dashboard, Error, Layout, Loading } from 'src/Core';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import useProject from 'src/hooks/useProject';
import Login from 'src/Login';
import authProvider from 'src/utils/authProvider';
import dataProvider from 'src/utils/dataProvider';
import { getCustomRouteObjects, getResourceObjects } from './Resources';
import Theme from './Theme';

const Resources = memo(() => {
  const [permissions, setPermissions] = useState(usePermissions());
  const project = useProject();
  const isIgboAPIProject = useIsIgboAPIProject();
  const resources = getResourceObjects(permissions)
    .filter(
      (resource) =>
        isIgboAPIProject ||
        (!isIgboAPIProject &&
          resource.generalProject &&
          Boolean(project.types.filter((type) => resource.projectTypes.includes(type)).length)),
    )
    .map((resource) => <Resource key={resource.name} {...resource} />);

  const customRoutes = getCustomRouteObjects()
    .filter((resource) => isIgboAPIProject || (!isIgboAPIProject && resource.generalProject))
    .map((customRoute) => <Route key={customRoute.path} {...customRoute} />);

  return (
    <AdminContext dataProvider={dataProvider} authProvider={authProvider}>
      <AdminUI
        layout={(props) => <Layout {...props} error={Error} />}
        dashboard={Dashboard}
        loginPage={Login}
        loading={() => <Loading setPermissions={setPermissions} />}
        theme={Theme}
        customRoutes={customRoutes}
      >
        {resources}
      </AdminUI>
    </AdminContext>
  );
});

const IgboAPIAdmin = (): ReactElement => (
  <BillingAccountProvider>
    <ProjectProvider>
      <UserProjectPermissionProvider>
        <Resources />
      </UserProjectPermissionProvider>
    </ProjectProvider>
  </BillingAccountProvider>
);

export default IgboAPIAdmin;

import { compact } from 'lodash';
import React, { ReactElement } from 'react';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import DataSourcesSettings from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings';
import GeneralSettings from 'src/Core/Collections/ProjectSettings/components/GeneralSettings';
import Settings from 'src/Core/Layout/components/Settings';
import useBillingAccount from 'src/hooks/useBillingAccount';
import useProject from 'src/hooks/useProject';

const ProjectSettings = (): ReactElement => {
  const project = useProject();
  const billingAccount = useBillingAccount();
  const isOrganizationPlan =
    billingAccount.productId === StripeProductEnum.ORGANIZATION && billingAccount.status === 'active';

  const tabLabels = compact(['General', isOrganizationPlan ? 'Data Sources' : null]);
  const tabPanels = compact([<GeneralSettings />, isOrganizationPlan ? <DataSourcesSettings /> : null]);

  return <Settings title={project?.title || 'Project'} tabLabels={tabLabels} tabPanels={tabPanels} />;
};

export default ProjectSettings;

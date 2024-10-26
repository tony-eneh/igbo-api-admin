import React, { ReactElement } from 'react';
import Settings from 'src/Core/Layout/components/Settings';
import GeneralSettings from 'src/Core/Collections/ProjectSettings/components/GeneralSettings';
import useProject from 'src/hooks/useProject';

const tabLabels = ['General'];
const tabPanels = [<GeneralSettings />];

const ProjectSettings = (): ReactElement => {
  const project = useProject();
  return <Settings title={project?.title || 'Project'} tabLabels={tabLabels} tabPanels={tabPanels} />;
};

export default ProjectSettings;

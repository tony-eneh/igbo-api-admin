import React from 'react';
import { ProjectContext } from 'src/App/contexts/ProjectContext';
import { ProjectData } from 'src/backend/controllers/utils/interfaces';

const useProject = (): ProjectData & { triggerRefetch: () => void } =>
  React.useContext<ProjectData & { triggerRefetch: () => void }>(ProjectContext);

export default useProject;

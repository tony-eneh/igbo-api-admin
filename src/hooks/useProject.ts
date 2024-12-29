import React from 'react';
import { ProjectContext } from 'src/App/contexts/ProjectContext';
import { ProjectData } from 'src/backend/controllers/utils/interfaces';

const useProject = (): ProjectData & { triggerRefetch: () => void; projects: ProjectData[] } =>
  React.useContext<ProjectData & { triggerRefetch: () => void; projects: ProjectData[] }>(ProjectContext);

export default useProject;

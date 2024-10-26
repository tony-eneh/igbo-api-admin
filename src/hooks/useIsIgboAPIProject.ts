import { IGBO_API_PROJECT_ID } from 'src/Core/constants';
import useProject from 'src/hooks/useProject';

const useIsIgboAPIProject = (): boolean => {
  const project = useProject();

  return project?.id?.toString?.() === IGBO_API_PROJECT_ID;
};

export default useIsIgboAPIProject;

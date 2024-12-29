import LocalStorageKeys from 'src/shared/constants/LocalStorageKeys';

const navigateToProject = (projectId: string): void => {
  window.localStorage.setItem(LocalStorageKeys.PROJECT_ID, projectId);
  window.location.href = '#/';
  window.location.reload();
};

export default navigateToProject;

import { ProjectData, UserProjectPermission, ViewableSectionData } from 'src/backend/controllers/utils/interfaces';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import Collection from 'src/shared/constants/Collection';
import LocalStorageKeys from 'src/shared/constants/LocalStorageKeys';
import navigateToProject from 'src/shared/utils/navigateToProject';
import authProvider from '../utils/authProvider';
import { request } from './utils/request';

const FIREBASE_AUTH_ERROR = 'Firebase ID token has expired.';

export const deleteProject = async (redirectProjectId = ''): Promise<boolean> => {
  const { data: result } = await request<{ success: boolean }>({
    method: 'DELETE',
    url: `${Collection.PROJECTS}`,
  });

  navigateToProject(redirectProjectId);
  return result.success;
};

export const deleteProjectData = async (): Promise<boolean> => {
  const { data: result } = await request<{ success: boolean }>({
    method: 'DELETE',
    url: `${Collection.PROJECTS}/data`,
  });

  return result.success;
};

export const postProject = async (project: Partial<ProjectData>): Promise<ProjectData> => {
  const { data: result } = await request<{ project: ProjectData }>({
    method: 'POST',
    url: `${Collection.PROJECTS}`,
    data: project,
  });
  return result.project;
};

export const getCurrentProject = async (): Promise<ProjectData> => {
  const projectId = window.localStorage.getItem(LocalStorageKeys.PROJECT_ID);

  const { data: result } = await request<{ project: ProjectData }>({
    method: 'GET',
    url: `${Collection.PROJECTS}/${projectId}`,
  }).catch((err) => {
    if (err?.response?.data?.error?.startsWith?.(FIREBASE_AUTH_ERROR)) {
      authProvider.logout();
    }
    return { data: null };
  });
  return result.project;
};

export const putCurrentProject = async (project: Partial<ProjectData>): Promise<ProjectData> => {
  const projectId = window.localStorage.getItem(LocalStorageKeys.PROJECT_ID);

  const { data: result } = await request<{ project: ProjectData }>({
    method: 'PUT',
    url: `${Collection.PROJECTS}/${projectId}`,
    data: project,
  });

  return result.project;
};

export const getAllUserProjects = async (): Promise<(ProjectData & { role: UserRoles })[]> => {
  const { data: result } = await request<{ projects: (ProjectData & { role: UserRoles })[] }>({
    method: 'GET',
    url: `${Collection.PROJECTS}/user`,
  });
  return result.projects;
};

export const getUserProjectPermission = async (): Promise<UserProjectPermission> => {
  const { data: result } = await request<{ userProjectPermission: UserProjectPermission }>({
    method: 'GET',
    url: `${Collection.USER_PROJECT_PERMISSIONS}`,
  });
  return result.userProjectPermission;
};

export const putUserProjectPermission = async (
  userProjectPermission: Partial<UserProjectPermission>,
): Promise<UserProjectPermission> => {
  const { data: result } = await request<{ userProjectPermission: UserProjectPermission }>({
    method: 'PUT',
    url: `${Collection.USER_PROJECT_PERMISSIONS}`,
    data: userProjectPermission,
  });
  return result.userProjectPermission;
};

// Viewable Sections

export const getViewableSections = async (): Promise<ViewableSectionData[]> => {
  const { data: result } = await request<{ viewableSections: ViewableSectionData[] }>({
    method: 'GET',
    url: `${Collection.VIEWABLE_SECTIONS}`,
  });
  return result.viewableSections;
};

export const getViewableSection = async (id: string): Promise<ViewableSectionData> => {
  const { data: result } = await request<{ viewableSection: ViewableSectionData }>({
    method: 'GET',
    url: `${Collection.VIEWABLE_SECTIONS}/${id}`,
  });
  return result.viewableSection;
};

export const postViewableSection = async ({
  title,
  description = '',
}: {
  title: string;
  description?: string;
}): Promise<ViewableSectionData> => {
  const { data: result } = await request<{ viewableSection: ViewableSectionData }>({
    method: 'POST',
    url: `${Collection.VIEWABLE_SECTIONS}`,
    data: {
      title,
      description,
    },
  });
  return result.viewableSection;
};

export const getViewableSectionsByTitle = async (title: string): Promise<ViewableSectionData[]> => {
  const { data: result } = await request<{ viewableSections: ViewableSectionData[] }>({
    method: 'GET',
    url: `${Collection.VIEWABLE_SECTIONS}`,
    params: {
      filters: { title },
    },
  });
  return result.viewableSections;
};

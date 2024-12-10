import { NextFunction, Response } from 'express';
import { assign } from 'lodash';
import mongoose, { Connection } from 'mongoose';
import { deleteAudioPronunciationByProjectIdHelper } from 'src/backend/controllers/audioPronunciations';
import { deleteExamplesByProjectIdHelper } from 'src/backend/controllers/examples';
import deleteExampleSuggestionsByProjectIdHelper from 'src/backend/controllers/exampleSuggestions/helpers/deleteExampleSuggestionsByProjectIdHelper';
import { deletePaywallByProjectIdHelper, putClearPaywallByProjectIdHelper } from 'src/backend/controllers/paywalls';
import {
  getUserProjectPermissionsHelper,
  postUserProjectPermissionHelper,
} from 'src/backend/controllers/userProjectPermissions';
import { handleQueries, packageResponse } from 'src/backend/controllers/utils';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { deleteWordsByProjectIdHelper } from 'src/backend/controllers/words/helpers';
import { deleteWordSuggestionsByProjectIdHelper } from 'src/backend/controllers/wordSuggestions';
import { projectSchema } from 'src/backend/models/Project';
import Author from 'src/backend/shared/constants/Author';
import EntityStatus from 'src/backend/shared/constants/EntityStatus';
import LicenseType from 'src/backend/shared/constants/LicenseType';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import VisibilityType from 'src/backend/shared/constants/VisibilityType';

/**
 *
 * @param param0
 * @returns Helper function that talks directly to MongoDB to fetch project by Id
 */
export const getProjectByIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.Project> => {
  const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

  return Project.findById(projectId);
};

/**
 *
 * @param param0 ownerId is the UserProjectPermission document Id associated with the owner user
 * @returns Project
 */
export const getProjectByOwnerUserProjectPermissionIdHelper = async ({
  mongooseConnection,
  ownerFirebaseId,
}: {
  mongooseConnection: Connection;
  ownerFirebaseId: string;
}): Promise<Interfaces.Project[]> => {
  const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

  return Project.find({ ownerFirebaseId });
};

/**
 * Deletes specified project's data
 * @param param0
 */
export const deleteProjectDataHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<void> => {
  // Delete examples, words, exampleSuggestions, wordSuggestions, and audioPronunciations
  await Promise.all([
    deleteExamplesByProjectIdHelper({ mongooseConnection, projectId }),
    deleteWordsByProjectIdHelper({ mongooseConnection, projectId }),
    deleteExampleSuggestionsByProjectIdHelper({ mongooseConnection, projectId }),
    deleteWordSuggestionsByProjectIdHelper({ mongooseConnection, projectId }),
    deleteAudioPronunciationByProjectIdHelper({ mongooseConnection, projectId }),
  ]);

  // Clear paywall stats
  await putClearPaywallByProjectIdHelper({ mongooseConnection, projectId });
};

/**
 * Deletes the specified project
 * @param param0
 * @returns Delete result
 */
export const deleteProjectHelper = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<mongoose.mongo.DeleteResult> => {
  const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

  return Project.findByIdAndDelete(projectId);
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Paginated Projects
 */
export const getProjects = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.ProjectData[]> | void> => {
  try {
    const { skip, limit } = await handleQueries(req);
    const { mongooseConnection } = req;
    const Project = mongooseConnection.model<Interfaces.ProjectData>('Project', projectSchema);

    const projects = (await Project.find({}, null, { skip, limit })).map((project) => project.toJSON());

    return await packageResponse<Interfaces.ProjectData>({
      res,
      docs: projects,
      model: Project,
      query: {},
    });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Fetches all projects that the requesting user has access to
 */
export const getUserProjects = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ projects: Interfaces.ProjectData & { role: UserRoles }[] }> | void> => {
  try {
    const { mongooseConnection, user } = req;
    const Project = mongooseConnection.model<Interfaces.ProjectData>('Project', projectSchema);
    console.time(`getUserProjects - Fetching user project permissions for user ${user.uid}`);
    const userProjectPermissions = await getUserProjectPermissionsHelper({ mongooseConnection, uid: user.uid });
    console.timeEnd(`getUserProjects - Fetching user project permissions for user ${user.uid}`);
    const projectIds = userProjectPermissions.map(({ projectId }) => projectId);
    console.time(`getUserProjects - Finding all projects associated with user ${user.uid}`);
    const projects = await Project.find({ _id: { $in: projectIds } });
    console.timeEnd(`getUserProjects - Finding all projects associated with user ${user.uid}`);

    return res.send({
      projects: projects.map((project) => ({
        ...project.toJSON(),
        role: userProjectPermissions.find(({ projectId }) => projectId.toString() === project.id.toString())?.role,
      })),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Fetches a project by its project Id
 */
export const getProjectById = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ project: Interfaces.ProjectData }> | void> => {
  try {
    const { mongooseConnection, params } = req;
    const { id: projectId } = params;

    const project = await getProjectByIdHelper({ mongooseConnection, projectId });
    if (!project) {
      throw new Error('Project not found.');
    }

    return res.send({ project });
  } catch (err) {
    return next(err);
  }
};

export const postProject = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ project: Interfaces.ProjectData }> | void> => {
  const { mongooseConnection, body, user } = req;

  try {
    const Project = mongooseConnection.model<Interfaces.ProjectData>('Project', projectSchema);

    const project = new Project(
      assign(body, {
        status: EntityStatus.ACTIVE,
        license: LicenseType.UNSPECIFIED,
        visibility: VisibilityType.PRIVATE,
      }),
    );
    const userProjectPermissionBody = {
      role: UserRoles.ADMIN,
      firebaseId: user.uid,
      email: user.email,
      grantingAdmin: Author.SYSTEM,
      status: EntityStatus.ACTIVE,
    };

    await postUserProjectPermissionHelper({
      mongooseConnection,
      projectId: project.id.toString(),
      body: userProjectPermissionBody,
    });

    project.ownerFirebaseId = user.uid;

    const savedProject = await project.save();

    return res.send({ project: savedProject });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Updates the specified project
 */
export const putProject = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ project: Interfaces.ProjectData }> | void> => {
  try {
    const { mongooseConnection, body, params } = req;
    const { id } = params;
    const Project = mongooseConnection.model<Interfaces.Project>('Project', projectSchema);

    const project = await Project.findById(id);

    if (!project) {
      throw new Error('Project not found.');
    }

    Object.entries(body).forEach(([key, value]) => {
      project[key] = value;
    });

    const savedProject = await project.save();

    return res.send({ project: savedProject });
  } catch (err) {
    return next(err);
  }
};

/**
 * Deletes all project data
 * @param req
 * @param res
 * @param next
 */
export const deleteProjectData = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: true }> | void> => {
  try {
    const { mongooseConnection, project } = req;

    const projectId = project.id.toString();

    await deleteProjectDataHelper({ mongooseConnection, projectId });

    return res.send({ success: true });
  } catch (err) {
    return next(err);
  }
};

/**
 * Deletes the specified project
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Success message
 */
export const deleteProject = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: true }> | void> => {
  try {
    const { mongooseConnection, project } = req;
    const projectId = project.id.toString();

    await deleteProjectDataHelper({ mongooseConnection, projectId });
    await deletePaywallByProjectIdHelper({ mongooseConnection, projectId });
    await deleteProjectHelper({ mongooseConnection, projectId });

    return res.send({ success: true });
  } catch (err) {
    return next(err);
  }
};

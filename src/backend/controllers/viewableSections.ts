import { NextFunction, Response } from 'express';
import { Connection } from 'mongoose';
import { getUserProjectPermissionHelper } from 'src/backend/controllers/userProjectPermissions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { viewableSectionSchema } from 'src/backend/models/ViewableSection';

/**
 *
 * @param param0
 * @returns Gets ViewableSections associated with specified project
 */
export const getViewableSectionsByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.ViewableSection[]> => {
  const ViewableSection = mongooseConnection.model<Interfaces.ViewableSection>(
    'ViewableSection',
    viewableSectionSchema,
  );

  return ViewableSection.find({
    projectId,
  });
};

/**
 *
 * @param param0
 * @returns Gets a single ViewableSection
 */
export const getViewableSectionByIdHelper = async ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string;
}): Promise<Interfaces.ViewableSection> => {
  const ViewableSection = mongooseConnection.model<Interfaces.ViewableSection>(
    'ViewableSection',
    viewableSectionSchema,
  );

  return ViewableSection.findById(id);
};

/**
 *
 * @param param0
 * @returns Gets ViewableSections associated with specified project
 */
export const postViewableSectionsHelper = async ({
  mongooseConnection,
  title,
  description,
  creatorId,
  projectId,
}: {
  mongooseConnection: Connection;
  title: string;
  description: string;
  creatorId: string;
  projectId: string;
}): Promise<Interfaces.ViewableSection> => {
  const ViewableSection = mongooseConnection.model<Interfaces.ViewableSection>(
    'ViewableSection',
    viewableSectionSchema,
  );

  const viewableSection = new ViewableSection({
    title,
    description,
    creatorId,
    projectId,
  });

  return viewableSection.save();
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Gets a ViewableSection for a specific project
 */
export const getViewableSection = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ viewableSection: Interfaces.ViewableSection }> | void> => {
  try {
    const { mongooseConnection, params } = req;
    const { id } = params;
    const viewableSection = await getViewableSectionByIdHelper({ mongooseConnection, id });

    if (!viewableSection) {
      throw new Error('Unable to find assigned group.');
    }

    return res.send({ viewableSection: viewableSection.toJSON() });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Gets ViewableSections for a specific project
 */
export const getViewableSections = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.UserProjectPermission> | void> => {
  try {
    const { mongooseConnection, query, params } = req;
    const { projectId } = query;

    const viewableSections = (await getViewableSectionsByProjectIdHelper({ mongooseConnection, projectId })).map(
      (viewableSection) => viewableSection.toJSON(),
    );

    // If the UI specifies filtering, then the filtered list of ViewableSections
    // will be provided
    if (params?.filter?.title) {
      const filteredViewableSections = viewableSections.filter((viewableSection) =>
        viewableSection.title.includes(params.filter.title),
      );
      return res.send({ viewableSections: filteredViewableSections });
    }

    return res.send({ viewableSections });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req
 * @param res
 * @param next
 * @returns Creates a new ViewableSection for a specific project
 */
export const postViewableSection = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.UserProjectPermission> | void> => {
  try {
    const { mongooseConnection, query, body, user } = req;
    const { projectId } = query;

    const viewableSection = await postViewableSectionsHelper({
      mongooseConnection,
      title: body.title || '',
      description: body.description || '',
      creatorId: user.uid,
      projectId,
    });

    return res.send({ viewableSection });
  } catch (err) {
    return next(err);
  }
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Handles applying ViewableSections on a UserProjectPermission
 */
export const putViewableSectionsUserProjectPermissions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { mongooseConnection, body, params, project } = req;
    const projectId = project.id.toString();
    const { uid } = params;
    const { viewableSectionIds = [] } = body;

    // UserProjectPermission of user that will have their viewable section changed
    const userProjectPermission = await getUserProjectPermissionHelper({ mongooseConnection, uid, projectId });

    if (!userProjectPermission) {
      throw new Error('User does not exist. Unable to change their assigned groups.');
    }

    userProjectPermission.viewableSectionIds = viewableSectionIds;

    await userProjectPermission.save();

    return res.send({ success: true });
  } catch (err) {
    console.error(err);
    return next(new Error('Unable to update assigned groups for the user. Please try again.'));
  }
};

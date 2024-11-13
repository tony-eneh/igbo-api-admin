import { NextFunction, Response } from 'express';
import { Connection } from 'mongoose';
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
}): Promise<Interfaces.ViewableSection[]> => {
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
 * @returns Gets ViewableSections for a specific project
 */
export const getViewableSections = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Interfaces.UserProjectPermission> | void> => {
  try {
    const { mongooseConnection, query } = req;
    const { projectId } = query;

    const viewableSections = (await getViewableSectionsByProjectIdHelper({ mongooseConnection, projectId })).map(
      (viewableSection) => viewableSection.toJSON(),
    );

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

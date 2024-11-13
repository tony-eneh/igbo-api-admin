import { NextFunction, Response } from 'express';
import { Connection } from 'mongoose';
import { getUserProjectPermissionHelper } from 'src/backend/controllers/userProjectPermissions';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import {
  ViewableSectionEntity,
  ViewableSectionEntityData,
} from 'src/backend/controllers/utils/interfaces/viewableSectionEntityInterfaces';
import { viewableSectionEntitySchema } from 'src/backend/models/viewableSectionEntity';
import Collection from 'src/shared/constants/Collection';

/**
 *
 * @param param0
 * @returns ViewableSectionEntities by Entity Id
 */
export const getViewableSectionEntitiesByEntityIdHelper = async ({
  mongooseConnection,
  entityId,
}: {
  mongooseConnection: Connection;
  entityId: string;
}): Promise<ViewableSectionEntity[]> => {
  const ViewableSectionEntity = mongooseConnection.model<ViewableSectionEntity>(
    'ViewableSectionEntity',
    viewableSectionEntitySchema,
  );

  return ViewableSectionEntity.find({ entityId });
};

/**
 *
 * @param param0
 * @returns Newly created ViewableSectionEntity for a specified entity
 */
export const postViewableSectionEntityHelper = async ({
  mongooseConnection,
  data,
}: {
  mongooseConnection: Connection;
  data: Pick<ViewableSectionEntityData, 'viewableSectionId' | 'entityType' | 'entityId'>;
}): Promise<ViewableSectionEntity> => {
  const ViewableSectionEntity = mongooseConnection.model<ViewableSectionEntity>(
    'ViewableSectionEntity',
    viewableSectionEntitySchema,
  );

  const viewableSectionEntity = new ViewableSectionEntity(data);

  return viewableSectionEntity.save();
};

/**
 * Deletes a specified ViewableSectionEntity
 * @param param0
 * @returns Success message
 */
export const deleteViewableSectionEntityByEntityIdHelper = async ({
  mongooseConnection,
  entityId,
}: {
  mongooseConnection: Connection;
  entityId: string;
}): Promise<{ success: boolean }> => {
  const ViewableSectionEntity = mongooseConnection.model<ViewableSectionEntity>(
    'ViewableSectionEntity',
    viewableSectionEntitySchema,
  );

  await ViewableSectionEntity.findOneAndDelete({ entityId });

  return { success: true };
};

/**
 * Deletes specified ViewableSectionEntity
 * @param param0
 * @returns Success message
 */
export const deleteViewableSectionEntityHelper = async ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string[];
}): Promise<{ success: boolean }> => {
  const ViewableSectionEntity = mongooseConnection.model<ViewableSectionEntity>(
    'ViewableSectionEntity',
    viewableSectionEntitySchema,
  );

  await ViewableSectionEntity.findByIdAndDelete(id);

  return { success: true };
};

/**
 * Deletes multiple specified ViewableSectionEntities
 * @param param0
 * @returns Success message
 */
export const deleteManyViewableSectionEntityByEntityIdsHelper = async ({
  mongooseConnection,
  entityIds,
}: {
  mongooseConnection: Connection;
  entityIds: string[];
}): Promise<{ success: boolean }> => {
  const ViewableSectionEntity = mongooseConnection.model<ViewableSectionEntity>(
    'ViewableSectionEntity',
    viewableSectionEntitySchema,
  );

  await ViewableSectionEntity.deleteMany({ entityId: { $in: entityIds } });

  return { success: true };
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Handles creating or deleting ViewableSectionEntity documents for a UserProjectPermission
 */
export const putViewableSectionEntityUserProjectPermissions = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { mongooseConnection, body, params, project } = req;
    const projectId = project.id.toString();
    const { uid } = params;
    const { viewableSectionIds } = body;

    // UserProjectPermission of user that will have their viewable section changed
    const userProjectPermission = await getUserProjectPermissionHelper({ mongooseConnection, uid, projectId });

    if (!userProjectPermission) {
      throw new Error('User does not exist. Unable to change their assigned groups.');
    }

    const userViewableSectionEntities = await getViewableSectionEntitiesByEntityIdHelper({
      mongooseConnection,
      entityId: userProjectPermission.toJSON().id.toString(),
    });
    console.log('what do we have here', userViewableSectionEntities, userProjectPermission.toJSON().id, body);

    // Deleting existing ViewableSectionEntities
    await Promise.all(
      userViewableSectionEntities.map(async (viewableSectionEntity) => {
        const viewableSectionEntityId = viewableSectionEntity.toJSON().id.toString();
        const viewableSectionEntityViewableSectionId = viewableSectionEntity.toJSON().viewableSectionId.toString();
        if (!viewableSectionIds.includes(viewableSectionEntityViewableSectionId)) {
          await deleteViewableSectionEntityHelper({ mongooseConnection, id: viewableSectionEntityId });
        }
      }),
    );

    // Adding ViewableSectionEntities
    await Promise.all(
      viewableSectionIds.map(async (viewableSectionId) => {
        if (
          !userViewableSectionEntities.find(
            (userViewableSectionEntity) =>
              userViewableSectionEntity.toJSON().viewableSectionId.toString() === viewableSectionId,
          )
        ) {
          await postViewableSectionEntityHelper({
            mongooseConnection,
            data: {
              viewableSectionId,
              entityType: Collection.USER_PROJECT_PERMISSIONS,
              entityId: userProjectPermission.toJSON().id.toString(),
            },
          });
        }
      }),
    );

    return res.send({ success: true });
  } catch (err) {
    console.error(err);
    return next(new Error('Unable to update assigned groups for the user. Please try again.'));
  }
};

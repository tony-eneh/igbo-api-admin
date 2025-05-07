import { NextFunction, Response } from 'express';
import { Connection, Document } from 'mongoose';
import { EditorRequest, ObjectDataSource } from 'src/backend/controllers/utils/interfaces';
import { objectDataSourceSchema } from 'src/backend/models/ObjectDataSource';

/**
 * Gets a Object Data Source
 * @param param0
 * @returns Object Data Source
 */
export const getObjectDataSourceById = ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string;
}): Promise<Document<ObjectDataSource, any, ObjectDataSource>> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  return ObjectDataSource.findById(id);
};

/**
 * Deletes a Object Data Source
 * @param param0
 * @returns
 */
export const deleteObjectDataSourceById = ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string;
}): Promise<void> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  return ObjectDataSource.findOneAndDelete({ _id: id });
};

/**
 * Creates a new Object Data Source
 * @param param0
 * @returns A Object Data Source
 */
export const postObjectDataSourceHelper = ({
  mongooseConnection,
  data,
}: {
  mongooseConnection: Connection;
  data: Omit<Partial<ObjectDataSource>, 'id' | '_id'>;
}): Promise<Document<ObjectDataSource, any, ObjectDataSource>> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  // TODO: hash the secret information
  const objectDataSource = new ObjectDataSource(data);

  return objectDataSource.save();
};

/**
 *
 * @param param0
 * @returns A Object Data Source associated with the project that is marked as selected
 */
export const getSelectedObjectDataSourceByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Document<ObjectDataSource, any, ObjectDataSource>> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  return ObjectDataSource.findOne({ projectId, selected: true });
};

/**
 * Updates a Object Data Source
 * @param param0
 * @returns A Relational Data Source
 */
export const putObjectDataSourceHelper = async ({
  mongooseConnection,
  id,
  data,
}: {
  mongooseConnection: Connection;
  id: string;
  data: Omit<Partial<ObjectDataSource>, 'id' | '_id'>;
}): Promise<Document<ObjectDataSource, any, ObjectDataSource>> => {
  const objectDataSource = await getObjectDataSourceById({ mongooseConnection, id });

  if (!objectDataSource) {
    return null;
  }

  // TODO: hash the secret information
  Object.entries(data).map(async ([key, value]) => {
    objectDataSource[key] = value;
  });

  return objectDataSource.save();
};

/**
 *
 * @param param0
 * @returns A Object Data Source associated with the project
 */
export const getObjectDataSourcesByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Document<ObjectDataSource, any, ObjectDataSource>[]> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  return ObjectDataSource.find({ projectId });
};

/**
 *
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Object Data Sources
 */
export const getObjectDataSources = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Document<ObjectDataSource, any, ObjectDataSource>[]> | void> => {
  try {
    const { mongooseConnection, query } = req;
    const { projectId } = query;
    const rawObjectDataSources = await getObjectDataSourcesByProjectId({ mongooseConnection, projectId });
    const objectDataSources = rawObjectDataSources.map((objectDataSource) => ({
      ...objectDataSource.toObject(),
      accessKey: (objectDataSource.toJSON().accessKey || '').substring(0, 7),
      secretAccessKey: (objectDataSource.toJSON().secretAccessKey || '').substring(0, 7),
    }));

    res.setHeader('Content-Range', objectDataSources.length);
    return res.send({ objectDataSources });
  } catch (err) {
    return next(err);
  }
};

/**
 * Creates a new Object Data Source
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Object Data Source
 */
export const postObjectDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<ObjectDataSource[]> | void> => {
  try {
    const { mongooseConnection, query, body } = req;
    const { projectId } = query;
    const objectDataSource = await postObjectDataSourceHelper({
      mongooseConnection,
      data: {
        ...body,
        projectId,
      },
    });

    return res.send({ objectDataSource });
  } catch (err) {
    return next(err);
  }
};

/**
 * Sets the Object Data Source as the selected one
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Object Data Source
 */
export const selectObjectDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<ObjectDataSource> | void> => {
  try {
    const { mongooseConnection, query, params } = req;
    const { id } = params;
    const { projectId } = query;
    const selectedObjectDataSource = await getSelectedObjectDataSourceByProjectId({
      mongooseConnection,
      projectId,
    });

    if (selectedObjectDataSource) {
      selectedObjectDataSource.selected = false;
      await selectedObjectDataSource.save();
    }

    const objectDataSource = await putObjectDataSourceHelper({
      mongooseConnection,
      id,
      data: {
        selected: true,
      },
    });

    return res.send({ objectDataSource });
  } catch (err) {
    return next(err);
  }
};

/**
 * Deletes a Object Data Source
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns
 */
export const deleteObjectDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { mongooseConnection, params } = req;
    const { id } = params;

    await deleteObjectDataSourceById({ mongooseConnection, id });
    return res.send({ success: true });
  } catch (err) {
    return next(err);
  }
};

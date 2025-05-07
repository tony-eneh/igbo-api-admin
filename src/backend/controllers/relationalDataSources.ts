import { NextFunction, Response } from 'express';
import { Connection, Document } from 'mongoose';
import { EditorRequest, RelationalDataSource } from 'src/backend/controllers/utils/interfaces';
import { relationalDataSourceSchema } from 'src/backend/models/RelationalDataSource';

/**
 * Gets a Relational Data Source
 * @param param0
 * @returns Relational Data Source
 */
export const getRelationalDataSourceById = ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string;
}): Promise<Document<RelationalDataSource, any, RelationalDataSource>> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  return RelationalDataSource.findById(id);
};

/**
 * Deletes a Relational Data Source
 * @param param0
 * @returns
 */
export const deleteRelationalDataSourceById = async ({
  mongooseConnection,
  id,
}: {
  mongooseConnection: Connection;
  id: string;
}): Promise<void> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  return RelationalDataSource.findOneAndDelete({ _id: id });
};

/**
 *
 * @param param0
 * @returns A Relational Data Source associated with the project that is marked as selected
 */
export const getSelectedRelationalDataSourceByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Document<RelationalDataSource, any, RelationalDataSource>> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  return RelationalDataSource.findOne({ projectId, selected: true });
};

/**
 * Creates a new Relational Data Source
 * @param param0
 * @returns A Relational Data Source
 */
export const postRelationalDataSourceHelper = ({
  mongooseConnection,
  data,
}: {
  mongooseConnection: Connection;
  data: Omit<Partial<RelationalDataSource>, 'id' | '_id'>;
}): Promise<Document<RelationalDataSource, any, RelationalDataSource>> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  // TODO: hash the secret information
  const relationalDataSource = new RelationalDataSource(data);

  return relationalDataSource.save();
};

/**
 * Updates a Relational Data Source
 * @param param0
 * @returns A Relational Data Source
 */
export const putRelationalDataSourceHelper = async ({
  mongooseConnection,
  id,
  data,
}: {
  mongooseConnection: Connection;
  id: string;
  data: Omit<Partial<RelationalDataSource>, 'id' | '_id'>;
}): Promise<Document<RelationalDataSource, any, RelationalDataSource>> => {
  const relationalDataSource = await getRelationalDataSourceById({ mongooseConnection, id });

  if (!relationalDataSource) {
    return null;
  }

  // TODO: hash the secret information
  Object.entries(data).map(async ([key, value]) => {
    relationalDataSource[key] = value;
  });

  return relationalDataSource.save();
};

/**
 *
 * @param param0
 * @returns Relational Data Source associated with the project
 */
export const getRelationalDataSourcesByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Document<RelationalDataSource, any, RelationalDataSource>[]> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  return RelationalDataSource.find({ projectId });
};

/**
 * Gets all Relational Data Sources
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Relational Data Sources
 */
export const getRelationalDataSources = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<Document<RelationalDataSource, any, RelationalDataSource>[]> | void> => {
  try {
    const { mongooseConnection, query } = req;
    const { projectId } = query;
    const rawRelationalDataSources = await getRelationalDataSourcesByProjectId({ mongooseConnection, projectId });
    const relationalDataSources = rawRelationalDataSources.map((relationalDataSource) => ({
      ...relationalDataSource.toObject(),
      uri: (relationalDataSource.toJSON().uri || '').substring(0, 7),
    }));

    res.setHeader('Content-Range', relationalDataSources.length);
    return res.send({ relationalDataSources });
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
export const postRelationalDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<RelationalDataSource> | void> => {
  try {
    const { mongooseConnection, query, body } = req;
    const { projectId } = query;
    const relationalDataSource = await postRelationalDataSourceHelper({
      mongooseConnection,
      data: {
        ...body,
        projectId,
      },
    });

    return res.send({ relationalDataSource });
  } catch (err) {
    return next(err);
  }
};

/**
 * Sets the Relational Data Source as the selected one
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Relational Data Source
 */
export const selectRelationalDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<RelationalDataSource> | void> => {
  try {
    const { mongooseConnection, query, params } = req;
    const { id } = params;
    const { projectId } = query;
    const selectedRelationalDataSource = await getSelectedRelationalDataSourceByProjectId({
      mongooseConnection,
      projectId,
    });

    if (selectedRelationalDataSource) {
      selectedRelationalDataSource.selected = false;
      await selectedRelationalDataSource.save();
    }

    const relationalDataSource = await putRelationalDataSourceHelper({
      mongooseConnection,
      id,
      data: {
        selected: true,
      },
    });

    return res.send({ relationalDataSource });
  } catch (err) {
    return next(err);
  }
};

/**
 * Deletes a Relational Data Source
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns
 */
export const deleteRelationalDataSource = async (
  req: EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { mongooseConnection, params } = req;
    const { id } = params;

    await deleteRelationalDataSourceById({ mongooseConnection, id });
    return res.send({ success: true });
  } catch (err) {
    return next(err);
  }
};

import { Connection } from 'mongoose';
import { ObjectDataSource } from 'src/backend/controllers/utils/interfaces';
import { objectDataSourceSchema } from 'src/backend/models/ObjectDataSource';

/**
 *
 * @param param0
 * @returns A Object Data Source associated with the project
 */
export const getObjectDataSourceByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<ObjectDataSource> => {
  const ObjectDataSource = mongooseConnection.model('ObjectDataSource', objectDataSourceSchema);

  return ObjectDataSource.findOne({ projectId });
};

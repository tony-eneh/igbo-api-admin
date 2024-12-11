import { Connection } from 'mongoose';
import { RelationalDataSource } from 'src/backend/controllers/utils/interfaces';
import { relationalDataSourceSchema } from 'src/backend/models/RelationalDataSource';

/**
 *
 * @param param0
 * @returns A Relational Data Source associated with the project
 */
export const getRelationalDataSourceByProjectId = ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<RelationalDataSource> => {
  const RelationalDataSource = mongooseConnection.model('RelationalDataSource', relationalDataSourceSchema);

  return RelationalDataSource.findOne({ projectId });
};

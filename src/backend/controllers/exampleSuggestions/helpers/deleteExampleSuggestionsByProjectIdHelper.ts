import mongoose, { Connection } from 'mongoose';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';

/**
 * Deletes multiple Example Suggestions
 * @param param0
 * @returns Delete result
 */
const deleteExampleSuggestionsByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<mongoose.mongo.DeleteResult> => {
  const ExampleSuggestion = mongooseConnection.model('ExampleSuggestion', exampleSuggestionSchema);

  const deleteResult = await ExampleSuggestion.deleteMany({ projectId });

  return deleteResult;
};

export default deleteExampleSuggestionsByProjectIdHelper;

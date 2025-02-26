import { Connection } from 'mongoose';
import { ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';

const getExampleSuggestionByIdHelper = async ({
  mongooseConnection,
  id,
  projectId,
}: {
  mongooseConnection: Connection;
  id: string;
  projectId: string;
}): Promise<ExampleSuggestion> => {
  const ExampleSuggestion = mongooseConnection.model<ExampleSuggestion>('ExampleSuggestion', exampleSuggestionSchema);

  const exampleSuggestion = await ExampleSuggestion.findOne({ _id: id, projectId });

  if (!exampleSuggestion) {
    throw new Error('No sentence draft was found.');
  }

  return exampleSuggestion;
};

export default getExampleSuggestionByIdHelper;

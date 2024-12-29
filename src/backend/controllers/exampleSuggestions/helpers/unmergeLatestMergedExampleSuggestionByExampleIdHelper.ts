import { Connection } from 'mongoose';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import * as Interfaces from '../../utils/interfaces';

/**
 * Gets the last Example Suggestion that was used to be merged into an Example
 * @param param0
 * @returns Example Suggestion
 */
const unmergeLatestMergedExampleSuggestionByExampleIdHelper = async ({
  mongooseConnection,
  exampleId,
  projectId,
}: {
  mongooseConnection: Connection;
  exampleId: string;
  projectId: string;
}): Promise<Interfaces.ExampleSuggestion> => {
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );

  const exampleSuggestion = (
    await ExampleSuggestion.find({ merged: exampleId, projectId }).sort({ updatedAt: -1 }).limit(1)
  )?.[0];

  if (!exampleSuggestion) {
    throw new Error('No sentence draft to recover exists.');
  }

  exampleSuggestion.merged = null;
  exampleSuggestion.mergedBy = null;

  return exampleSuggestion.save();
};

export default unmergeLatestMergedExampleSuggestionByExampleIdHelper;

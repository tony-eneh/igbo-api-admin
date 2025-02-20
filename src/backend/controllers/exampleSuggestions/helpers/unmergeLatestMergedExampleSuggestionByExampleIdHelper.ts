import { Connection } from 'mongoose';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import { PrismaClient } from '@prisma/client';
import * as Interfaces from '../../utils/interfaces';

/**
 * Gets the last Example Suggestion that was used to be merged into an Example
 * @param param0
 * @returns Example Suggestion
 */
const unmergeLatestMergedExampleSuggestionByExampleIdHelper = async ({
  prismaClient,
  mongooseConnection,
  exampleId,
  projectId,
}: {
  prismaClient: PrismaClient | undefined;
  mongooseConnection: Connection;
  exampleId: string;
  projectId: string;
}): Promise<Interfaces.ExampleSuggestion> => {
  if (prismaClient) {
    const exampleSuggestion = await prismaClient.examplesuggestions.findFirst({
      where: {
        merged: exampleId,
        projectId,
      },
    });
    // @ts-expect-error
    return prismaClient.examplesuggestions.update({
      where: {
        id: exampleSuggestion.id,
      },
      data: {
        merged: null,
        mergedBy: null,
      },
    });
  }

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

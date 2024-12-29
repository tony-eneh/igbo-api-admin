import { Connection } from 'mongoose';
import createExample, { prismaCreateExample } from 'src/backend/controllers/examples/helpers/createExample';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { updateDocumentMerge } from 'src/backend/controllers/utils';
import { PrismaClient } from '@prisma/client';

/**
 * Creates a new Example document from an existing Example Suggestion document
 * @param exampleSuggestion
 * @param mergedBy
 * @param mongooseConnection
 * @returns
 */
const createExampleFromSuggestion = async (
  exampleSuggestion: Interfaces.ExampleSuggestion,
  mergedBy: string,
  mongooseConnection: Connection,
  prismaClient: PrismaClient | undefined,
  projectId: string,
): Promise<Interfaces.Example> => {
  let exampleDB;
  if (prismaClient) {
    exampleDB = await prismaCreateExample(prismaClient, exampleSuggestion.toObject(), projectId);
  } else {
    exampleDB = await createExample(exampleSuggestion.toObject() as Interfaces.ExampleClientData, mongooseConnection);
  }
  const example = await exampleDB
    .then(async (example: Interfaces.Example) => {
      const updatedExampleSuggestion = await updateDocumentMerge(exampleSuggestion, example.id.toString(), mergedBy);
      if (prismaClient) {
        prismaClient.examplesuggestions.update({
          where: {
            id: exampleSuggestion.id,
          },
          data: {
            merged: updatedExampleSuggestion.merged.toString(),
            mergedBy: updatedExampleSuggestion.mergedBy,
          },
        });
      } else {
        await updatedExampleSuggestion.save();
      }
      return example;
    })
    .catch((error) => {
      throw new Error(error.message || 'An error occurred while creating a new sentence.');
    });
  return example;
};

export default createExampleFromSuggestion;

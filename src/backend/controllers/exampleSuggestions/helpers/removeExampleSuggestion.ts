import { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import { sendRejectedEmail } from 'src/backend/controllers/email';
import shouldEmailExampleSuggestionAuthor from 'src/backend/controllers/exampleSuggestions/helpers/shouldEmailExampleSuggestionAuthor';
import { findUser } from 'src/backend/controllers/users';
import SuggestionTypeEnum from 'src/backend/shared/constants/SuggestionTypeEnum';
import { PrismaClient } from '@prisma/client';

/**
 * Deletes the current Example Suggestion
 * @param id
 * @param mongooseConnection
 * @returns Delete confirmation message
 */
export const removeExampleSuggestion = ({
  id,
  projectId,
  mongooseConnection,
  prismaClient,
}: {
  id: string;
  projectId: string;
  mongooseConnection: Connection;
  prismaClient: PrismaClient | undefined;
}): Promise<Interfaces.ExampleSuggestion> => {
  let deletePromise;

  if (prismaClient) {
    deletePromise = prismaClient.examplesuggestions.delete({
      where: {
        projectId,
        id,
      },
    });
  } else {
    const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
      'ExampleSuggestion',
      exampleSuggestionSchema,
    );
    deletePromise = ExampleSuggestion.findOneAndDelete({ _id: id, projectId });
  }

  return deletePromise
    .then(async (exampleSuggestion: Interfaces.ExampleSuggestion) => {
      console.log(`deleted example! ${JSON.stringify(exampleSuggestion)}`);
      if (!exampleSuggestion) {
        throw new Error('No example suggestion exists with the provided id.');
      }
      // console.log('Error with finding user while deleting example sentence', err);
      const { email: userEmail } = ((await findUser(exampleSuggestion.authorId).catch(() => ({
        email: '',
      }))) as Interfaces.FormattedUser) || { email: '' };
      /* Sends rejection email to Nkọwa okwu authors if they provided an email and the exampleSuggestion isn't merged */
      if (userEmail && !exampleSuggestion.merged && shouldEmailExampleSuggestionAuthor(exampleSuggestion)) {
        sendRejectedEmail({
          to: [userEmail],
          suggestionType: SuggestionTypeEnum.EXAMPLE,
          ...(prismaClient ? exampleSuggestion : exampleSuggestion.toObject()),
        });
      }
      return exampleSuggestion;
    })
    .catch(() => {
      // console.log('Unable to delete example suggestion', err);
      throw new Error('An error has occurred while deleting and return a single example suggestion');
    });
};

export default removeExampleSuggestion;

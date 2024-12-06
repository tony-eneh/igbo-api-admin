import { assign } from 'lodash';
import { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';

/**
 * Helper function that updates an Example Suggestion
 * @param param0
 * @returns Updated Example Suggestion
 */
const updateExampleSuggestion = ({
  id,
  projectId,
  data: clientData,
  mongooseConnection,
}: {
  id: string;
  projectId: string;
  data: Partial<Interfaces.ExampleClientData>;
  mongooseConnection: Connection;
}): Promise<(Interfaces.ExampleSuggestion & Partial<Interfaces.ExampleClientData>) | void> => {
  const data = assign(clientData);
  delete data.authorId;
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );
  const exampleSuggestion = ExampleSuggestion.findOne({ _id: id, projectId }).then(
    async (exampleSuggestion: Interfaces.ExampleSuggestion) => {
      if (!exampleSuggestion) {
        throw new Error("Example suggestion doesn't exist");
      }
      if (exampleSuggestion.merged) {
        throw new Error('Unable to edit a merged example suggestion');
      }

      const updatedExampleSuggestion = assign(exampleSuggestion, data);

      // Updates the user interactions to include the current user
      const updatedUserInteractions = new Set(
        updatedExampleSuggestion.userInteractions.concat(data?.userInteractions || []),
      );
      updatedExampleSuggestion.userInteractions = Array.from(updatedUserInteractions);

      return updatedExampleSuggestion.save();
    },
  );

  return exampleSuggestion;
};

export default updateExampleSuggestion;

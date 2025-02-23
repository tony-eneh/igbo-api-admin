import { Connection } from 'mongoose';
import { populateFirebaseUsers } from 'src/backend/controllers/utils';
import { ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import { getViewableSectionByIdHelper } from 'src/backend/controllers/viewableSections';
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

  const dbExampleSuggestion = await ExampleSuggestion.findOne({ _id: id, projectId });

  if (!dbExampleSuggestion) {
    throw new Error('No sentence draft was found.');
  }

  let exampleSuggestion = dbExampleSuggestion.toJSON();
  const viewableSections = await Promise.all(
    dbExampleSuggestion.viewableSectionIds.map((viewableSectionId) =>
      getViewableSectionByIdHelper({ mongooseConnection, id: viewableSectionId }),
    ),
  );

  exampleSuggestion.viewableSections = viewableSections;

  // Resolves Firebase Users
  exampleSuggestion = await populateFirebaseUsers(exampleSuggestion, ['approvals', 'denials']);

  return exampleSuggestion;
};

export default getExampleSuggestionByIdHelper;

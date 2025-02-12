import { Connection } from 'mongoose';
import { ExampleClientData, ExampleSuggestion, ExampleSuggestionData } from 'src/backend/controllers/utils/interfaces';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';

export const insertManyExampleSuggestionsHelper = async ({
  mongooseConnection,
  data,
}: {
  mongooseConnection: Connection;
  data: Pick<ExampleClientData, 'source' | 'projectId' | 'type' | 'viewableSectionIds'>[];
}): Promise<ExampleSuggestion[]> => {
  const ExampleSuggestion = mongooseConnection.model<ExampleSuggestionData>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );

  return ExampleSuggestion.insertMany(data);
};

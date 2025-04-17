import { ExampleData } from 'src/backend/controllers/utils/interfaces/exampleInterfaces';
import { Suggestion, SuggestionData } from 'src/backend/controllers/utils/interfaces/suggestionInterfaces';
import { ViewableSection } from 'src/backend/controllers/utils/interfaces/viewableSectionInterfaces';

export interface ExampleSuggestionData extends ExampleData, SuggestionData {
  originalExampleId?: string;
  exampleForSuggestion: boolean;
}

export interface ExampleSuggestion extends Suggestion, ExampleSuggestionData {
  viewableSections: ViewableSection[];
}

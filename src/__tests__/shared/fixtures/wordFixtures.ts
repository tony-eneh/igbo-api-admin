import { cloneDeep } from 'lodash';
import { DefinitionSchema, WordData, WordDialect, WordSuggestionData } from 'src/backend/controllers/utils/interfaces';
import TenseEnum from 'src/backend/shared/constants/TenseEnum';
import WordAttributeEnum from 'src/backend/shared/constants/WordAttributeEnum';
import WordClassEnum from 'src/backend/shared/constants/WordClassEnum';

export const definitionFixture = (data?: Partial<DefinitionSchema>): DefinitionSchema => {
  return {
    wordClass: WordClassEnum.ADJ,
    definitions: [],
    label: '',
    igboDefinitions: [],
    nsibidi: '',
    nsibidiCharacters: [],
    id: '6596ca4a6fab49612273b724',
    ...cloneDeep(data),
  };
};

export const wordFixture = (data?: Partial<WordData & { createdAt: Date }>): WordData & { createdAt: Date } => ({
  attributes: Object.values(WordAttributeEnum).reduce(
    (finalAttributes, attribute) => ({ ...finalAttributes, [attribute]: false }),
    {} as { [key in WordAttributeEnum]: boolean },
  ),
  conceptualWord: '',
  frequency: 1,
  hypernyms: [],
  hyponyms: [],
  pronunciation: '',
  relatedTerms: [],
  stems: [],
  updatedAt: new Date(),
  createdAt: new Date(),
  variations: [],
  normalized: '',
  word: '',
  wordPronunciation: '',
  definitions: [definitionFixture()],
  dialects: [],
  tags: [],
  tenses: Object.values(TenseEnum).reduce(
    (finalTenses, tense) => ({ ...finalTenses, [tense]: '' }),
    {} as { [key in TenseEnum]: string },
  ),
  id: '6596ca4a6fab49612273b724',
  ...cloneDeep(data),
});

export const wordSuggestionFixture = (
  data?: Partial<WordSuggestionData & { createdAt: Date }>,
): WordSuggestionData & { createdAt: Date } => ({
  ...wordFixture(),
  approvals: [],
  denials: [],
  examples: [],
  merged: null,
  mergedBy: null,
  userInteractions: [],
  editorsNotes: '',
  ...cloneDeep(data),
});

export const dialectFixture = (data?: Partial<WordDialect>): WordDialect => ({
  dialects: [],
  id: '6596ca4a6fab49612273b724',
  pronunciation: '',
  variations: [],
  word: '',
  ...cloneDeep(data),
});

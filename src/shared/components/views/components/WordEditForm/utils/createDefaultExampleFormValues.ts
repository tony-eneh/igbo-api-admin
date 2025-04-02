import { assign, pick } from 'lodash';
import { Record } from 'react-admin';
import { PronunciationSchema } from 'src/backend/controllers/utils/interfaces';
import ExampleStyle from 'src/backend/shared/constants/ExampleStyle';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';

const cleanPronunciationField = (pronunciation: PronunciationSchema) => ({
  audio: pronunciation.audio,
  speaker: typeof pronunciation.speaker === 'string' ? pronunciation.speaker : pronunciation.speaker.uid,
  archived: pronunciation.archived,
});

const createDefaultExampleFormValues = (record: Record = { id: '' }): any => {
  const data = assign(pick(record, ['associatedDefinitionsSchemas', 'editorsNotes', 'meaning', 'nsibidi']), {
    source: {
      text: record.source?.text,
      language: LanguageLabels[record.source?.language] || LanguageLabels.UNSPECIFIED,
      pronunciations: (record.source?.pronunciations || []).map(cleanPronunciationField),
    },
    translations: (record.translations || []).map((translation) => ({
      text: translation.text,
      language: LanguageLabels[translation?.language] || LanguageLabels.UNSPECIFIED,
      pronunciations: (translation?.pronunciations || []).map(cleanPronunciationField),
    })),
    style: pick(
      Object.values(ExampleStyle).find(({ value }) => value === record.style),
      ['value', 'label'],
    ) || { value: '', label: '' },
    nsibidiCharacters: (record?.nsibidiCharacters || []).map((nsibidiCharacterId) => ({ text: nsibidiCharacterId })),
    associatedWords: (record?.associatedWords || []).map((associatedWordId) => ({ id: associatedWordId })),
  });
  return data;
};

export default createDefaultExampleFormValues;

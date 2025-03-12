import { get } from 'lodash';
import { Example } from 'src/backend/controllers/utils/interfaces';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';

/**
 * Extracts the source and destination language from the record
 */
export default (record: Example): { sourceLanguage: string; destinationLanguage: string } => {
  const sourceLanguageLabel = LanguageLabels[get(record, 'source.language')]?.label;
  const destinationLanguageLabel = LanguageLabels[get(record, 'translations.0.language')]?.label;

  return {
    sourceLanguage: sourceLanguageLabel || 'Source language',
    destinationLanguage: destinationLanguageLabel || 'Destination language',
  };
};

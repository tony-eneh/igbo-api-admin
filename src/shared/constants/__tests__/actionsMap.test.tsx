import { noop } from 'lodash';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import actionsMap from 'src/shared/constants/actionsMap';

describe('actionsMap', () => {
  it('succeeds to bulk upload examples', async () => {
    const data = {
      sentences: [
        {
          source: { text: 'text', language: LanguageEnum.IGBO },
          translations: [{ text: 'text', language: LanguageEnum.ENGLISH }],
        },
      ],
    };
    await actionsMap.BulkUploadExamples.executeAction({ data, onProgressSuccess: noop, onProgressFailure: noop });
  });

  it('fails to bulk upload examples - no language', async () => {
    const data = {
      sentences: [
        {
          source: { text: 'text', language: LanguageEnum.IGBO },
          translations: [{ text: 'text' }],
        },
      ],
    };
    await actionsMap.BulkUploadExamples.executeAction({ data, onProgressSuccess: noop, onProgressFailure: noop }).catch(
      (err) => {
        expect(err.message).toEqual('A language is required for all sentences.');
      },
    );
  });

  it('fails to bulk upload examples - invalid language', async () => {
    const data = {
      sentences: [
        {
          source: { text: 'text', language: LanguageEnum.IGBO },
          translations: [{ text: 'text', language: 'invalid' }],
        },
      ],
    };
    await actionsMap.BulkUploadExamples.executeAction({ data, onProgressSuccess: noop, onProgressFailure: noop }).catch(
      (err) => {
        expect(err.message).toEqual(
          'An unsupported language was specified. Please request for the language to be supported.',
        );
      },
    );
  });
});

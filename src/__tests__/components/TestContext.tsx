import { ChakraProvider } from '@chakra-ui/react';
import { configure } from '@testing-library/react';
import { cloneDeep, noop } from 'lodash';
import { TestContext as ReactAdminTestContext } from 'ra-test';
import React, { ReactElement, useState } from 'react';
import { DataProviderContext, Record } from 'react-admin';
import { useForm } from 'react-hook-form';
import { wordRecord } from 'src/__tests__/__mocks__/documentData';
import { wordFixture } from 'src/__tests__/shared/fixtures';
import ChakraTheme from 'src/App/ChakraTheme';
import { DefinitionSchema, ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import WordClass from 'src/backend/shared/constants/WordClass';
import { SentenceVerification } from 'src/Core/Collections/IgboSoundbox/types/SoundboxInterfaces';
import createDefaultExampleFormValues from 'src/shared/components/views/components/WordEditForm/utils/createDefaultExampleFormValues';
import createDefaultNsibidiCharacterFormValues from 'src/shared/components/views/components/WordEditForm/utils/createDefaultNsibidiCharacterFormValues';
import createDefaultWordFormValues from 'src/shared/components/views/components/WordEditForm/utils/createDefaultWordFormValues';
import Collections from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';

configure({ testIdAttribute: 'data-test' });

const mockGetUserMedia = jest.fn(async () => new Promise<void>((resolve) => resolve()));

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // Deprecated
    removeListener: jest.fn(), // Deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});
URL.createObjectURL = (value) => value;

export const mocks = {
  Audio: {
    pause: jest.fn(),
    play: jest.fn(),
    addEventListener: jest.fn(),
  },
  clipboard: {
    writeText: jest.fn(),
  },
};
// Audio mock
global.Audio = jest.fn().mockImplementation(() => ({
  pause: mocks.Audio.pause,
  play: mocks.Audio.play,
  addEventListener: mocks.Audio.addEventListener,
}));

Object.defineProperty(global.navigator, 'mediaDevices', {
  value: {
    getUserMedia: mockGetUserMedia,
  },
});
global.navigator.clipboard = {
  writeText: mocks.clipboard.writeText,
};

// IntersectionObserver mock
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null,
});
window.IntersectionObserver = mockIntersectionObserver;

window.scrollTo = noop;

jest.mock('firebase');
jest.mock('firebase/auth');
jest.mock('@heartexlabs/label-studio');
jest.mock('react-admin');
jest.mock('mic-recorder-to-mp3');
jest.mock('src/shared/API');
jest.mock('src/shared/DataCollectionAPI');
jest.mock('src/shared/UserAPI');
jest.mock('src/hooks/useRecorder');

const TestContext = ({
  children,
  dataProvider,
  isListView,
  record,
  index,
  basePath = '/',
  resource,
  ...rest
}: {
  view?: Views;
  basePath?: string;
  resource?: Collections;
  save?: () => void;
  children: JSX.Element | JSX.Element[];
  dataProvider?: any;
  isListView?: boolean;
  record?: Record;
  groupIndex?: number;
  index?: number;
  dialects?: any[];
  setDialects?: (value: any) => void;
  pronunciations?: ExampleSuggestion['pronunciations'];
  review?: SentenceVerification;
  definitions?: DefinitionSchema[];
}): ReactElement => {
  const nativeDataProvider = () =>
    Promise.resolve({
      data: {},
    });
  const history = jest.fn(() => ({
    listen: jest.fn(),
  }));

  const staticRecord = cloneDeep(record || wordFixture(wordRecord));

  const { control, watch } = useForm({
    defaultValues:
      resource === Collections.EXAMPLE_SUGGESTIONS
        ? createDefaultExampleFormValues(staticRecord)
        : resource === Collections.NSIBIDI_CHARACTERS
        ? createDefaultNsibidiCharacterFormValues(staticRecord)
        : createDefaultWordFormValues(staticRecord),
    mode: 'onChange',
  });

  const [, setIsDirty] = useState(false);

  return (
    <ReactAdminTestContext {...rest}>
      <DataProviderContext.Provider value={dataProvider || nativeDataProvider}>
        <ChakraProvider theme={ChakraTheme}>
          {React.Children.map(children, (child) =>
            React.cloneElement(child, {
              control,
              errors: {},
              record: staticRecord,
              originalWordRecord: staticRecord,
              getValues: jest.fn(),
              setValue: jest.fn(),
              setDialects: jest.fn(),
              // TODO: useFieldArray for dialects
              dialects: staticRecord.dialects,
              options: Object.entries(WordClass),
              history,
              watch,
              // TODO: useFieldArray for dialects
              index,
              setIsDirty,
              basePath,
              resource,
              ...rest,
              ...child.props,
            }),
          )}
        </ChakraProvider>
      </DataProviderContext.Provider>
    </ReactAdminTestContext>
  );
};

export default TestContext;

import { Box, HStack, Spinner } from '@chakra-ui/react';
import { get } from 'lodash';
import React, { ReactElement, useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import ExampleStyle from 'src/backend/shared/constants/ExampleStyle';
import ExampleStyleEnum from 'src/backend/shared/constants/ExampleStyleEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import useFirebaseUid from 'src/hooks/useFirebaseUid';
import ResourceConnectionButton from 'src/shared/components/buttons/ResourceConnectionButton';
import Collection from 'src/shared/constants/Collection';
import { Input } from 'src/shared/primitives';
import getRecordLanguages from 'src/shared/utils/getRecordLanguages';
import network from 'src/utils/dataProvider';
import AudioRecorder from '../../../../AudioRecorder';
import NsibidiInput from '../../NsibidiForm/NsibidiInput';
import ExamplesInterface from './ExamplesInterface';

const Example = ({ example, index, remove, control, setValue, getValues }: ExamplesInterface): ReactElement => {
  const [originalRecord, setOriginalRecord] = useState(null);
  const uid = useFirebaseUid();
  const {
    source = { language: LanguageEnum.UNSPECIFIED, text: '', pronunciations: [] },
    translations = [{ language: LanguageEnum.UNSPECIFIED, text: '', pronunciations: [] }],
    meaning = '',
    nsibidi = '',
    exampleId = '',
    originalExampleId,
  } = example;
  // Need localExample to rerender on state change
  const [localExample, setLocalExample] = useState(example);
  const [isExistingExample, setIsExistingExample] = useState(!!originalExampleId);
  const { sourceLanguage, destinationLanguage } = getRecordLanguages(localExample);
  const deleteMessage = isExistingExample
    ? `This is an existing example suggestion that is being updated. Clicking this button will NOT
    permanently delete the example sentence, rather it will be archived (saved) but hidden.`
    : 'This is a new example suggestion. Clicking this button will delete it permanently.';

  const onSelectSourceLanguage = (languageLabel) => {
    setValue(`examples[${index}].source.language`, languageLabel);
    setLocalExample({ ...(getValues(`examples[${index}]`) || {}) });
  };

  const onSelectDestinationLanguage = (languageLabel) => {
    setValue(`examples[${index}].translations.0.language`, languageLabel);
    setLocalExample({ ...(getValues(`examples[${index}]`) || {}) });
  };

  useEffect(() => {
    setIsExistingExample(!!originalExampleId);
  }, [example]);

  useEffect(() => {
    (async () => {
      setOriginalRecord(
        originalExampleId ? await network.getOne(Collection.EXAMPLES, { id: originalExampleId }) : example,
      );
    })();
  }, []);

  return originalRecord ? (
    <Box className="list-container" key={`${exampleId}-${get(source, 'text')}-${get(translations, '0.text')}`}>
      <Box
        data-example-id={exampleId}
        data-original-example-id={originalExampleId}
        className="flex flex-col w-full space-y-3"
      >
        <Controller
          render={({ field: props }) => (
            <input
              {...props}
              style={{ opacity: 0, pointerEvents: 'none', position: 'absolute' }}
              data-test={`examples-${index}-igbo-id`}
            />
          )}
          name={`examples.${index}.exampleId`}
          defaultValue={exampleId}
          control={control}
        />
        <h3 className="text-gray-700">{`${sourceLanguage}:`}</h3>
        <HStack>
          <Controller
            render={({ field: props }) => (
              <Input
                {...props}
                flex={2}
                placeholder={`Example in ${sourceLanguage}`}
                data-test={`examples-${index}-igbo-input`}
              />
            )}
            name={`examples[${index}].source.text`}
            defaultValue={get(source, 'text')}
            control={control}
          />
          <Select
            className="w-full flex-1"
            placeholder="Select source language"
            options={Object.values(LanguageLabels).filter((label) => label.value !== LanguageEnum.UNSPECIFIED)}
            defaultValue={get(getValues(), `examples[${index}].source.language`)}
            onChange={onSelectSourceLanguage}
          />
        </HStack>
        <h3 className="text-gray-700">{`${destinationLanguage}:`}</h3>
        <HStack>
          <Controller
            render={({ field: props }) => (
              <Input
                {...props}
                flex={2}
                isDisabled={Boolean(destinationLanguage === 'Destination language')}
                placeholder={`Example in ${destinationLanguage} (literal)`}
                data-test={`examples-${index}-english-input`}
              />
            )}
            name={`examples[${index}].translations.0.text`}
            defaultValue={get(source, 'translations.0.text')}
            control={control}
          />
          <Select
            className="w-full flex-1"
            placeholder="Select destination language"
            options={Object.values(LanguageLabels).filter((label) => label.value !== LanguageEnum.UNSPECIFIED)}
            defaultValue={get(getValues(), `examples[${index}].translations.0.language`)}
            onChange={onSelectDestinationLanguage}
          />
        </HStack>
        <h3 className="text-gray-700">Meaning:</h3>
        <Controller
          render={({ field: props }) => (
            <Input
              {...props}
              placeholder="Example in English (meaning)"
              data-test={`examples-${index}-meaning-input`}
            />
          )}
          name={`examples[${index}].meaning`}
          defaultValue={meaning}
          control={control}
        />
        {/* Only render Nsibidi if working with Igbo */}
        {destinationLanguage === LanguageLabels[LanguageEnum.IGBO].label ||
        sourceLanguage === LanguageLabels[LanguageEnum.IGBO].label ? (
          <>
            <h3 className="text-gray-700">Nsịbịdị:</h3>
            <Controller
              render={({ field: props }) => (
                <NsibidiInput
                  {...props}
                  placeholder="Example in Nsịbịdị"
                  data-test={`examples-${index}-nsibidi-input`}
                  nsibidiFormName={`examples[${index}].nsibidiCharacters`}
                  control={control}
                />
              )}
              name={`examples[${index}].nsibidi`}
              defaultValue={nsibidi}
              control={control}
            />{' '}
          </>
        ) : null}
        <input
          style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
          {...control.register(`examples[${index}].style.value`)}
          defaultValue={get(example, 'style.value') || ExampleStyleEnum.NO_STYLE}
        />
        <input
          style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
          {...control.register(`examples[${index}].style.value`)}
          defaultValue={get(example, 'style.label') || ExampleStyle[ExampleStyleEnum.NO_STYLE].label}
        />
        {source.pronunciations?.length ? (
          source.pronunciations.map((_, pronunciationIndex) => (
            <>
              <input
                style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
                {...control.register(`examples[${index}].source.pronunciations[${pronunciationIndex}].audio`)}
                defaultValue={source.pronunciations[pronunciationIndex]?.audio}
              />
              <input
                style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
                {...control.register(`examples[${index}].source.pronunciations[${pronunciationIndex}].speaker`)}
                defaultValue={source.pronunciations[pronunciationIndex]?.speaker}
              />
            </>
          ))
        ) : (
          <>
            <input
              style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
              {...control.register(`examples[${index}].source.pronunciations[0].audio`)}
              defaultValue={source.pronunciations[0]?.audio}
            />
            <input
              style={{ position: 'absolute', pointerEvents: 'none', opacity: 0 }}
              {...control.register(`examples[${index}].source.pronunciations[0].audio`)}
              defaultValue={source.pronunciations[0]?.speaker}
            />
          </>
        )}
        {/* Only updates the first audio in the example's pronunciation array */}
        <AudioRecorder
          path="source.pronunciations[0].audio"
          getFormValues={() => get(getValues(), `examples[${index}].source.pronunciations[0].audio`)}
          setPronunciation={(_, value) => {
            if (!get(getValues(), `examples[${index}].source.pronunciations[0]`)) {
              setValue(`examples[${index}].source.pronunciations`, [{ audio: value, speaker: uid }]);
            } else {
              setValue(`examples[${index}].source.pronunciations[0].audio`, value);
              setValue(`examples[${index}].source.pronunciations[0].speaker`, uid);
            }
          }}
          record={example}
          originalRecord={originalRecord}
          formTitle="Igbo Sentence Recording"
          formTooltip="Record the audio for the Igbo example sentence only one time.
          You are able to record over pre-existing recordings."
        />
      </Box>
      <ResourceConnectionButton
        tooltip={deleteMessage}
        shouldArchive={isExistingExample}
        onClick={() => remove(index)}
      />
    </Box>
  ) : (
    <Spinner />
  );
};

export default Example;

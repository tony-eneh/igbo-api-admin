import { Box, Button, Heading, HStack, Link, Text, Tooltip, useToast, VStack } from '@chakra-ui/react';
import { compact, noop } from 'lodash';
import pluralize from 'pluralize';
import React, { ReactElement, useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { LuExternalLink, LuPlus, LuTrash2 } from 'react-icons/lu';
import Select from 'react-select';
import { ExampleClientData } from 'src/backend/controllers/utils/interfaces';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import ResourceNavigationController from 'src/Core/Collections/components/ResourceNavigationController';
import { REQUEST_LANGUAGE_FORM_URL } from 'src/Core/constants';
import useProject from 'src/hooks/useProject';
import RecorderBase from 'src/shared/components/views/components/AudioRecorder/RecorderBase';
import { postExampleSuggestionAudio } from 'src/shared/DataCollectionAPI';
import { transformLanguage } from 'src/shared/utils/form/tranformers';
import Completed from '../../../components/Completed';
import FreeAudioResolver from './resolvers/FreeAudioResolver';

const EXAMPLE_LIMIT = 5;
const RecordFreeAudio = ({
  setIsDirty,
}: {
  setIsDirty: React.Dispatch<React.SetStateAction<boolean>>;
}): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isNavigationEnabled, setIsNavigationEnabled] = useState(true);
  const project = useProject();
  const toast = useToast();
  const {
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: { examples: [] },
    ...FreeAudioResolver(),
    mode: 'onChange',
  });
  const {
    fields: examples,
    append,
    remove,
  } = useFieldArray({
    control,
    name: 'examples',
  });
  const isCompleteEnabled =
    getValues('examples')?.length &&
    getValues('examples')?.every(({ source }) => source.pronunciations.every(({ audio }) => Boolean(audio)));

  const handleAddAudioPronunciation = () => {
    append({ source: { text: '', pronunciations: [{ audio: '' }], language: null } });
  };

  const handlePronunciation = (audioData: string, index: number) => {
    setValue(`examples.${index}.source.pronunciations.0.audio`, audioData);
  };

  const handleResetPronunciation = (index: number) => {
    setValue(`examples.${index}.source.pronunciations.0.audio`, '');
  };

  const handleUploadAudio = async (payload) => {
    try {
      setIsLoading(true);
      await postExampleSuggestionAudio(payload);
      toast({
        title: 'Completed 🎉',
        position: 'top-right',
        variant: 'left-accent',
        description: `You have recorded audio for ${pluralize('sentence', payload.length, true)}`,
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: { examples: Pick<ExampleClientData, 'source'>[] }) => {
    const cleanedData = data.examples.map((example) => ({
      ...example,
      source: {
        ...example.source,
        language: transformLanguage(example.source.language),
      },
    }));

    try {
      setIsUploading(true);
      await handleUploadAudio(cleanedData);
      setIsComplete(true);
    } catch (err) {
      toast({
        title: 'An error occurred',
        description: 'Unable to upload recorded audio.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (!isComplete) {
      setValue('examples', []);
    }
  }, [isComplete]);

  return !isComplete ? (
    <VStack gap={4} justifyContent="space-between" p={6} flex={1}>
      <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col justify-between">
        <Box className="flex flex-col justify-center items-center space-y-4">
          <Heading as="h1" textAlign="center" fontSize="2xl" color="gray.600">
            Record or upload audio
          </Heading>
          <Text fontFamily="Silka">
            Record or upload audio for spoken speech. Make sure this audio is clear to hear and understand.
          </Text>
          <VStack width="full" alignItems="start" gap={4}>
            {examples.map((example, exampleIndex) => (
              <VStack width="full" key={example.id}>
                <HStack
                  width="full"
                  justifyContent={{ base: 'end', md: 'start' }}
                  flexDirection={{ base: 'column', md: 'row' }}
                  gap={2}
                >
                  <RecorderBase
                    path="pronunciation"
                    hideTitle
                    onStartRecording={() => setIsNavigationEnabled(false)}
                    onStopRecording={(audioData) => {
                      handlePronunciation(audioData, exampleIndex);
                      setIsNavigationEnabled(true);
                    }}
                    onResetRecording={() => handleResetPronunciation(exampleIndex)}
                    audioValue={getValues(`examples[${exampleIndex}].source.pronunciations[0].audio`)}
                    toastEnabled={false}
                  />
                  <VStack width="full">
                    <Controller
                      name={`examples[${exampleIndex}].source.language`}
                      control={control}
                      render={({ field: props }) => (
                        <Select
                          {...props}
                          className="w-full"
                          placeholder="Select a language"
                          options={compact(
                            Object.values(LanguageLabels).filter((value) => project.languages.includes(value.value)),
                          )}
                        />
                      )}
                    />
                    <Text fontSize="xs">
                      Don&apos;t see a language?{' '}
                      <Link href={REQUEST_LANGUAGE_FORM_URL} target="_blank" textDecoration="underline" gap={2}>
                        Click here to request adding a new language to this list.
                        <LuExternalLink style={{ display: 'inline-block' }} />
                      </Link>
                    </Text>
                    <Button
                      leftIcon={<LuTrash2 />}
                      onClick={() => remove(exampleIndex)}
                      width="full"
                      isDisabled={!isNavigationEnabled}
                    >
                      Delete
                    </Button>
                  </VStack>
                </HStack>
                {errors.examples?.[exampleIndex]?.source?.audio && (
                  <p className="error">An audio recording is required</p>
                )}
                {errors.examples?.[exampleIndex]?.source?.language && <p className="error">A language is required</p>}
                {errors.examples && <p className="error">{errors.examples.message || errors.examples[0]?.message}</p>}
              </VStack>
            ))}
            <Tooltip
              label={examples.length >= EXAMPLE_LIMIT ? `The limit of audio recordings is ${EXAMPLE_LIMIT}` : ''}
            >
              <Button
                variant="primary"
                leftIcon={<LuPlus />}
                onClick={examples.length >= EXAMPLE_LIMIT ? noop : handleAddAudioPronunciation}
                isDisabled={examples.length >= EXAMPLE_LIMIT}
              >
                Add audio pronunciation
              </Button>
            </Tooltip>
          </VStack>
        </Box>
        <Box
          data-test="editor-recording-options"
          className="flex flex-col justify-center items-center space-y-4 w-full"
        >
          <ResourceNavigationController
            resources={examples}
            isNavigationEnabled={isNavigationEnabled}
            onComplete={noop}
            isCompleteEnabled={isCompleteEnabled}
            isLoading={isLoading || isUploading}
          />
        </Box>
      </form>
    </VStack>
  ) : (
    <Completed
      type={ProjectType.TEXT_AUDIO_ANNOTATION}
      isVerifying={false}
      setIsComplete={setIsComplete}
      setIsDirty={setIsDirty}
    />
  );
};

export default RecordFreeAudio;

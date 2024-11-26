import { Box, Heading, HStack, Input, Text, useBreakpointValue, useToast, VStack } from '@chakra-ui/react';
import pluralize from 'pluralize';
import React, { ReactElement, useEffect, useState } from 'react';
import ReactAudioPlayer from 'react-audio-player';
import { ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import ResourceNavigationController from 'src/Core/Collections/components/ResourceNavigationController';
import { API_ROUTE } from 'src/shared/constants';
import Collections from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';
import {
  getRandomExampleSuggestionsToTranscribe,
  putExampleSuggestionTranscriptions,
} from 'src/shared/DataCollectionAPI';
import { Card, Spinner } from 'src/shared/primitives';
import Completed from '../../../components/Completed';
import EmptyExamples from '../../EmptyExamples';

const TranscribeAudio = ({
  setIsDirty,
}: {
  setIsDirty: React.Dispatch<React.SetStateAction<boolean>>;
}): ReactElement => {
  const [examples, setExamples] = useState<ExampleSuggestion[] | null>(null);
  const [transcriptions, setTranscriptions] = useState<{ id: string; transcription: string }[]>([]);
  const [pronunciations, setPronunciations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(-1);
  const [visitedLastExampleIndex, setVisitedLastExampleIndex] = useState(false);
  const isCompleteEnabled =
    !isUploading && transcriptions.some((transcription) => transcription.transcription) && visitedLastExampleIndex;
  const toast = useToast();
  const audioPlayerWidth = useBreakpointValue({
    base: '',
    md: 'var(--chakra-sizes-md)',
    lg: 'var(--chakra-sizes-lg)',
    xl: 'var(--chakra-sizes-xl)',
  });

  const handleNext = () => {
    if (exampleIndex !== examples.length - 1) {
      setExampleIndex(exampleIndex + 1);
    }
  };

  const handleBack = () => {
    if (exampleIndex !== 0) {
      setExampleIndex(exampleIndex - 1);
    }
  };

  const handleSkip = () => {
    const updatedPronunciations = [...pronunciations];
    updatedPronunciations[exampleIndex] = '';
    setPronunciations(updatedPronunciations);
    setIsDirty(true);
    handleNext();
  };

  const handleTranscriptionText = (text: string, index) => {
    const updatedTranscriptions = [...transcriptions];
    updatedTranscriptions[index] = {
      id: examples[exampleIndex].id,
      transcription: text,
    };
    setTranscriptions(updatedTranscriptions);
  };

  const handleUploadAudio = async () => {
    try {
      const payload = transcriptions
        .filter((transcription) => transcription.id && transcription.transcription)
        .map((transcription) => ({
          id: transcription.id,
          source: { text: transcription.transcription },
        }));
      setIsLoading(true);
      await putExampleSuggestionTranscriptions(payload);
      toast({
        title: 'Completed 🎉',
        position: 'top-right',
        variant: 'left-accent',
        description: `You have transcribed ${pluralize('audio recording', payload.length, true)}`,
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setIsUploading(true);
      await handleUploadAudio();
      setIsComplete(true);
    } catch (err) {
      toast({
        title: 'An error occurred',
        description: 'Unable to complete transcribing audio recordings.',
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
      setIsLoading(true);
      (async () => {
        try {
          const randomExamples = await getRandomExampleSuggestionsToTranscribe();
          setExamples(randomExamples);
          setExampleIndex(0);
          setPronunciations(new Array(randomExamples.length).fill(''));
        } catch (err) {
          toast({
            title: 'An error occurred',
            description: 'Unable to retrieve example sentences.',
            status: 'error',
            duration: 4000,
            isClosable: true,
          });
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [isComplete]);

  useEffect(() => {
    if (exampleIndex >= examples?.length - 1) {
      setVisitedLastExampleIndex(true);
    }
  }, [exampleIndex, examples]);

  useEffect(() => {
    if (!pronunciations.every((pronunciation) => !pronunciation)) {
      setIsDirty(true);
    }
  }, [pronunciations]);

  const shouldRenderExamples = !isLoading && exampleIndex !== -1 && examples?.length && !isComplete;
  const noExamples = !isLoading && !examples?.length && !isComplete;
  const currentExample = examples?.[exampleIndex] || {
    source: { text: '', language: LanguageEnum.UNSPECIFIED, pronunciations: [] },
    id: '',
  };
  // eslint-disable-next-line max-len
  const currentExampleHref = `${API_ROUTE}/#/${Collections.EXAMPLE_SUGGESTIONS}/${examples?.[exampleIndex]?.id}/${Views.SHOW}`;

  return shouldRenderExamples ? (
    <VStack gap={4} justifyContent="space-between" p={6} flex={1}>
      <Box className="flex flex-col justify-center items-center space-y-4">
        <Heading as="h1" textAlign="center" fontSize="2xl" color="gray.600">
          Transcribe audio
        </Heading>
        <Text fontFamily="Silka">Transcribe the audio by typing what you hear</Text>
        <Card href={currentExampleHref}>
          <VStack alignItems="start" gap={2}>
            <ReactAudioPlayer
              style={{
                height: '40px',
                width: audioPlayerWidth,
              }}
              id="audio"
              src={currentExample.source.pronunciations[0].audio}
              controls
            />
            <Text fontSize="sm" color="gray.600">
              Language: {LanguageLabels[currentExample.source.language].label}
            </Text>
          </VStack>
        </Card>
      </Box>
      <HStack
        width="full"
        gap={2}
        spacing={0}
        p={6}
        backgroundColor="gray.50"
        borderRadius="md"
        borderWidth="1px"
        borderColor="gray.300"
        flexDirection={{ base: 'column', md: 'row' }}
      >
        <Input
          placeholder="Audio transcription"
          defaultValue={transcriptions[exampleIndex]?.transcription || ''}
          onChange={(e) => handleTranscriptionText(e.target.value, exampleIndex)}
        />
      </HStack>
      <Box data-test="editor-recording-options" className="flex flex-col justify-center items-center space-y-4 w-full">
        <ResourceNavigationController
          index={exampleIndex}
          resources={examples}
          onBack={handleBack}
          onNext={handleNext}
          onSkip={handleSkip}
          isNavigationEnabled
          onComplete={handleComplete}
          isCompleteEnabled={isCompleteEnabled}
          isLoading={isLoading}
        />
      </Box>
    </VStack>
  ) : noExamples ? (
    <EmptyExamples recording setIsDirty={setIsDirty} />
  ) : isComplete ? (
    <Completed
      type={ProjectType.TEXT_AUDIO_ANNOTATION}
      isVerifying={false}
      setIsComplete={setIsComplete}
      setIsDirty={setIsDirty}
    />
  ) : (
    <Spinner />
  );
};

export default TranscribeAudio;

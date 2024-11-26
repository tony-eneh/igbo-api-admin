import { Box, Heading, Text, useToast, VStack } from '@chakra-ui/react';
import { cloneDeep } from 'lodash';
import pluralize from 'pluralize';
import React, { ReactElement, useEffect, useState } from 'react';
import { ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import ReviewActions from 'src/backend/shared/constants/ReviewActions';
import ResourceNavigationController from 'src/Core/Collections/components/ResourceNavigationController';
import { SentenceTranscriptionVerification } from 'src/Core/Collections/IgboSoundbox/types/SoundboxInterfaces';
import SandboxTranscriptionReviewer from 'src/Core/Collections/IgboSoundbox/views/audioToText/SandboxTranscriptionReviewer';
import { API_ROUTE } from 'src/shared/constants';
import Collections from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';
import {
  getRandomTranscriptionExampleSuggestionsToReview,
  putRandomExampleSuggestionReviewsForTranscription,
} from 'src/shared/DataCollectionAPI';
import { Card, Spinner } from 'src/shared/primitives';
import Completed from '../../../components/Completed';
import EmptyExamples from '../../EmptyExamples';

const VerifyTranscribedAudio = ({
  setIsDirty,
}: {
  setIsDirty: React.Dispatch<React.SetStateAction<boolean>>;
}): ReactElement => {
  const [examples, setExamples] = useState<ExampleSuggestion[] | null>(null);
  const [reviews, setReviews] = useState<SentenceTranscriptionVerification[]>([]);
  const [pronunciations, setPronunciations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(-1);
  const [visitedLastExampleIndex, setVisitedLastExampleIndex] = useState(false);
  const toast = useToast();
  const isCompleteEnabled = !isUploading && reviews.some(({ review }) => review !== null) && visitedLastExampleIndex;
  const shouldRenderExamples = !isLoading && exampleIndex !== -1 && examples?.length && !isComplete;
  const noExamples = !isLoading && !examples?.length && !isComplete;
  const currentExample = examples?.[exampleIndex] || {
    source: { text: '', language: LanguageEnum.UNSPECIFIED, pronunciations: [] },
    id: '',
  };
  // eslint-disable-next-line max-len
  const currentExampleHref = `${API_ROUTE}/#/${Collections.EXAMPLE_SUGGESTIONS}/${examples?.[exampleIndex]?.id}/${Views.SHOW}`;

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

  const updateReviews = (id: string, action: ReviewActions) => {
    const clonedReviews = cloneDeep(reviews);
    const currentExampleReview = clonedReviews[exampleIndex];
    currentExampleReview.review = action;
    setReviews(clonedReviews);
  };

  const handleOnDeny = () => {
    if (currentExample.id) {
      updateReviews(currentExample.id, ReviewActions.DENY);
      setIsDirty(true);
    }
  };

  const handleOnApprove = () => {
    if (currentExample.id) {
      updateReviews(currentExample.id, ReviewActions.APPROVE);
      setIsDirty(true);
    }
  };

  const handleUploadReviews = async () => {
    try {
      const payload = reviews;
      setIsLoading(true);
      await putRandomExampleSuggestionReviewsForTranscription(payload);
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
      await handleUploadReviews();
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
          const randomExamples = await getRandomTranscriptionExampleSuggestionsToReview();
          setExamples(randomExamples);
          setExampleIndex(0);
          const defaultReviews: SentenceTranscriptionVerification[] = randomExamples.map(({ id }) => ({
            id: id.toString(),
            review: null,
          }));
          setReviews(defaultReviews);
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

  return shouldRenderExamples ? (
    <VStack gap={4} justifyContent="space-between" p={6} flex={1}>
      <Box className="flex flex-col justify-center items-center space-y-4">
        <Heading as="h1" textAlign="center" fontSize="2xl" color="gray.600">
          Transcribe audio
        </Heading>
        <Text fontFamily="Silka">Transcribe the audio by typing what you hear</Text>
        <Card href={currentExampleHref}>
          <SandboxTranscriptionReviewer
            source={currentExample.source}
            onApprove={handleOnApprove}
            onDeny={handleOnDeny}
            review={reviews[exampleIndex]}
          />
        </Card>
      </Box>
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

export default VerifyTranscribedAudio;

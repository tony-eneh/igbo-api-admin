import { HStack, Text, Tooltip } from '@chakra-ui/react';
import { noop } from 'lodash';
import React, { ReactElement } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { ExampleSuggestion } from 'src/backend/controllers/utils/interfaces';
import SubmitBatchButton from 'src/Core/Collections/components/SubmitBatchButton';
import { SentenceVerification } from 'src/Core/Collections/IgboSoundbox/types/SoundboxInterfaces';
import { ActivityButton } from 'src/shared/primitives';

const ResourceNavigationController = ({
  index = -1,
  onBack,
  onNext,
  onSkip,
  onComplete,
  resources,
  isNavigationEnabled,
  isCompleteEnabled,
  isIncompleteLabel = 'Please record at least one audio to complete this section',
  isLoading,
}: {
  index?: number;
  onBack?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  onComplete: () => void;
  resources: ExampleSuggestion[] | SentenceVerification[];
  isNavigationEnabled: boolean;
  isCompleteEnabled: boolean;
  isIncompleteLabel?: string;
  isLoading: boolean;
}): ReactElement => {
  const showNavigation = onBack && onNext && onSkip;
  return (
    <HStack
      width="full"
      flexDirection={{ base: 'column', md: 'row' }}
      gap={4}
      mt={4}
      justifyContent={showNavigation ? 'space-between' : 'flex-end'}
    >
      {showNavigation ? (
        <HStack gap={4} justifyContent="space-between" width="full">
          <ActivityButton
            tooltipLabel="You will not lose your current progress by going back."
            onClick={index !== 0 ? onBack : noop}
            leftIcon={<LuArrowLeft />}
            aria-label="Previous sentence"
            isDisabled={!isNavigationEnabled || index === 0}
            label="Previous"
          />
          <Text fontFamily="Silka" fontWeight="bold">{`${index + 1} / ${resources.length}`}</Text>
          <ActivityButton
            onClick={!resources[index] ? onSkip : index === resources.length - 1 ? noop : onNext}
            rightIcon={<LuArrowRight />}
            aria-label="Next sentence"
            isDisabled={!isNavigationEnabled || index === resources.length - 1}
            label="Next"
          />
        </HStack>
      ) : null}
      <Tooltip label={!isCompleteEnabled ? isIncompleteLabel : ''}>
        <SubmitBatchButton
          isLoading={isLoading}
          isClickEnabled={isCompleteEnabled}
          onClick={onComplete}
          isDisabled={!isCompleteEnabled || !isNavigationEnabled}
          aria-label="Complete recordings"
        />
      </Tooltip>
    </HStack>
  );
};

export default ResourceNavigationController;

import { Button } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuPlus } from 'react-icons/lu';

const AddAudioPronunciationButton = ({
  onClick,
}: {
  onClick: (value: Partial<Record<string, any>> | Partial<Record<string, any>>[], shouldFocus?: boolean) => void;
}): ReactElement => (
  <Button aria-label="Add audio pronunciation" onClick={onClick} leftIcon={<LuPlus />} my={6} variant="primary">
    Add Audio Pronunciation
  </Button>
);

export default AddAudioPronunciationButton;

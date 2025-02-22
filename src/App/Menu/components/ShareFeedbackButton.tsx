import { Button } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuExternalLink } from 'react-icons/lu';
import { FEEDBACK_FORM_URL } from 'src/Core/constants';

const ShareFeedbackButton = (): ReactElement => {
  const openFeedbackForm = () => {
    window.open(FEEDBACK_FORM_URL, '_blank');
  };
  return (
    <Button
      onClick={openFeedbackForm}
      backgroundColor="black"
      color="white"
      border="none"
      gap="4"
      mx="12px"
      _hover={{ backgroundColor: 'black' }}
      _active={{ backgroundColor: 'black' }}
      _focus={{ backgroundColor: 'black' }}
    >
      Share feedback
      <LuExternalLink />
    </Button>
  );
};

export default ShareFeedbackButton;

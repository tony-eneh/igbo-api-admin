import { IconButton, Tooltip } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { FiStopCircle } from 'react-icons/fi';

const StopButton = ({ onClick, path }: { onClick: () => void; path: string }): ReactElement => (
  <Tooltip label="Stop recording">
    <IconButton
      aria-label="Stop"
      icon={<FiStopCircle color="white" />}
      borderRadius="lg"
      borderColor="red.500"
      backgroundColor="red.500"
      _hover={{ backgroundColor: 'red.500' }}
      _active={{ backgroundColor: 'red.500' }}
      _focus={{ backgroundColor: 'red.500' }}
      padding="0px"
      data-test={`stop-recording-button${path === 'headword' ? '' : `-${path}`}`}
      className="flex justify-center items-center"
      onClick={onClick}
    />
  </Tooltip>
);

export default StopButton;

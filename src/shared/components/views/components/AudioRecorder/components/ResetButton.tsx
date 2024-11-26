import { IconButton, Tooltip } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { FiRefreshCw } from 'react-icons/fi';

const ResetButton = ({ onClick, path }: { onClick: () => void; path: string }): ReactElement => (
  <Tooltip label="Reset recording">
    <IconButton
      aria-label="Reset recording"
      color="gray.600"
      icon={<FiRefreshCw />}
      data-test={`reset-recording-button${path === 'headword' ? '' : `-${path}`}`}
      backgroundColor="white"
      _hover={{ backgroundColor: 'white' }}
      onClick={onClick}
      borderRadius="lg"
      borderWidth="2px"
      borderColor="gray.200"
      variant="ghost"
    />
  </Tooltip>
);

export default ResetButton;

import { Box, HStack, Text, Tooltip, useDisclosure } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuInfo } from 'react-icons/lu';

const InfoTooltipLabel = ({ label, tooltipLabel }: { label: string; tooltipLabel: string }): ReactElement => {
  const { isOpen, onOpen, onClose, onToggle } = useDisclosure();

  return (
    <HStack alignItems="start">
      {label ? <Text fontWeight="medium">{label}</Text> : null}
      <Tooltip label={tooltipLabel} isOpen={isOpen}>
        <Box onClick={onToggle} onMouseEnter={onOpen} onMouseLeave={onClose} display="inline">
          <LuInfo style={{ display: 'inline' }} />
        </Box>
      </Tooltip>
    </HStack>
  );
};

export default InfoTooltipLabel;

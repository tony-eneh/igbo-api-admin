import { Box, Text, Tooltip, useDisclosure } from '@chakra-ui/react';
import { noop } from 'lodash';
import React, { ReactElement } from 'react';
import { LuInfo } from 'react-icons/lu';

const FormHeader = ({
  title,
  subtitle,
  tooltip,
  color,
  onClick,
  href,
}: {
  title: string;
  subtitle?: string;
  tooltip?: string;
  color?: string;
  onClick?: () => any;
  href?: string;
}): ReactElement => {
  const { isOpen, onOpen, onClose, onToggle } = useDisclosure();

  const handleClickLink = () => {
    if (href) {
      window.open(href, '_blank');
    }
  };
  return (
    <Box
      className={`flex flex-row items-center${onClick ? ' cursor-pointer' : ''}`}
      onClick={onClick || noop}
      my={title ? 2 : 0}
    >
      <Box>
        <Text
          className={`form-header${onClick ? ' hover:underline' : ''}`}
          fontWeight="medium"
          color={color}
          width="min-content"
          m={0}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text fontSize="sm" color="gray.400" fontStyle="italic">
            {subtitle}
          </Text>
        ) : null}
      </Box>
      {tooltip ? (
        <Tooltip label={tooltip} isOpen={isOpen}>
          <Box onMouseEnter={onOpen} onMouseLeave={onClose} onClick={onToggle}>
            <LuInfo color={color} className="ml-2" onClick={handleClickLink} />
          </Box>
        </Tooltip>
      ) : null}
    </Box>
  );
};

FormHeader.defaultProps = {
  tooltip: '',
  color: 'gray.700',
  onClick: null,
};

export default FormHeader;

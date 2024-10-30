import { Box, Button, ButtonProps, Tooltip } from '@chakra-ui/react';
import React, { ReactElement } from 'react';

const ActivityButton = ({
  icon,
  leftIcon,
  rightIcon,
  tooltipLabel,
  label,
  ...props
}: ButtonProps & {
  tooltipLabel?: string;
  label: string;
  rightIcon?: ReactElement;
  leftIcon?: ReactElement;
  icon?: ReactElement;
}): ReactElement => (
  <Tooltip label={tooltipLabel}>
    <Box>
      <Button {...props}>{label}</Button>
    </Box>
  </Tooltip>
);

export default ActivityButton;

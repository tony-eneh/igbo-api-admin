import React, { ReactElement } from 'react';
import { Box, Spinner as ChakraSpinner, SpinnerProps } from '@chakra-ui/react';

const Spinner = (props: SpinnerProps): ReactElement => (
  <Box width="full" height="full" display="flex" justifyContent="center" alignItems="center">
    <ChakraSpinner color="black" {...props} />
  </Box>
);

export default Spinner;

import { Box, Spinner, Text } from '@chakra-ui/react';
import React, { ReactElement } from 'react';

const Loading = (): ReactElement => (
  <Box height="100vh" width="100vw" display="flex" justifyContent="center" alignItems="center">
    <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column" className="space-y-6">
      <Spinner size="xl" />
      <Text>Loading the page, please wait a moment.</Text>
    </Box>
  </Box>
);

export default Loading;

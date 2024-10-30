import { Button, Heading, Text, VStack } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { acceptIgboAPIRequest } from 'src/shared/InviteAPI';

const JoinIgboAPIProject = (): ReactElement => {
  const handleJoinIgboAPI = async () => {
    await acceptIgboAPIRequest();
    window.location.reload();
  };
  return (
    <VStack alignItems="start" width="full">
      <Heading>Want to contribute to open-source?</Heading>
      <Text>Contribute directly to the open-source Igbo API project, the largest Igbo-English dataset.</Text>
      <Button onClick={handleJoinIgboAPI} rightIcon={<LuArrowRight />} variant="primary">
        Join Igbo API
      </Button>
    </VStack>
  );
};

export default JoinIgboAPIProject;

import { Button, chakra, Heading, HStack, Link, ListItem, UnorderedList, VStack } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuPlayCircle, LuSlack } from 'react-icons/lu';
import { DEMO_VIDEO, JOIN_SLACK_URL } from 'src/Core/constants';
import useProject from 'src/hooks/useProject';

const UserGuideBanner = ({ isIgboAPIProject }: { isIgboAPIProject: boolean }): ReactElement => {
  const project = useProject();
  return (
    <VStack alignItems="start" p={4} borderRadius="md" backgroundColor="blue.50" width="full">
      <HStack justifyContent="space-between" width="full">
        <Heading fontSize="lg">User Guide</Heading>
        <Link href={DEMO_VIDEO} target="_blank">
          <Button fontSize="sm" leftIcon={<LuPlayCircle />}>
            Watch Demo Video
          </Button>
        </Link>
      </HStack>
      <UnorderedList>
        <ListItem fontSize={{ base: 'sm', md: 'md' }}>
          Welcome to your Sabbi{' '}
          <Link href="/" fontWeight="bold" color="blue.400">
            Dashboard
          </Link>{' '}
          for <chakra.span fontWeight="bold">{project.title}</chakra.span> where you can see all your pending tasks.
        </ListItem>
        <ListItem fontSize={{ base: 'sm', md: 'md' }}>
          On the bottom of the side bar menu, click on your name to navigate to your{' '}
          <Link href="/#/profile?tab=Account" fontWeight="bold" color="blue.400">
            Profile
          </Link>
          . Please self-identify with the languages you and speak to see more available tasks.
        </ListItem>
        <ListItem fontSize={{ base: 'sm', md: 'md' }}>
          You can also view all your monthly contributions by visiting your{' '}
          <Link href="/#/profile?tab=General" fontWeight="bold" color="blue.400">
            Profile
          </Link>
          .
        </ListItem>
        {isIgboAPIProject ? (
          <ListItem fontSize={{ base: 'sm', md: 'md' }}>
            Have questions? Please Join our{' '}
            <Link href={JOIN_SLACK_URL} target="_blank" fontWeight="bold" color="blue.400">
              <chakra.span mr={2}>
                <LuSlack style={{ display: 'inline-block' }} />
              </chakra.span>
              Slack community
            </Link>{' '}
            and connect with others contributing to this massive dataset.
          </ListItem>
        ) : null}
      </UnorderedList>
    </VStack>
  );
};

export default UserGuideBanner;

import { Button, Heading, HStack, Text, useDisclosure, VStack } from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import useProject from 'src/hooks/useProject';
import { Confirmation } from 'src/shared/components';
import Collection from 'src/shared/constants/Collection';
import { deleteProject, deleteProjectData } from 'src/shared/ProjectAPI';

const DangerZone = (): ReactElement => {
  const [dangerOption, setDangerOption] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { id: projectId, projects } = useProject();
  const redirectProjectId = projects.find((project) => project.id !== projectId)?.id?.toString() || '';

  const dangerZoneOptions = [
    {
      title: 'Delete project data',
      description: 'Deletes all project data.',
      buttonLabel: 'Delete data',
      content: 'Deleting project data is a permanent action. You will not be able to retrieve your data.',
      type: 'Delete',
      successMessage: 'Project data deleted',
      executeAction: deleteProjectData,
    },
    {
      title: 'Delete this project',
      description: 'Once you delete a project, there is no going back. Please be sure.',
      buttonLabel: 'Delete this project',
      content: 'Deleting a project is a permanent action. You will not be able to retrieve your project.',
      type: 'Delete',
      successMessage: 'Project deleted',
      executeAction: () => deleteProject(redirectProjectId),
    },
  ];

  const openConfirmation = (index: number) => {
    const dangerZoneOption = dangerZoneOptions[index];
    setDangerOption(dangerZoneOption);
    onOpen();
  };

  useEffect(() => {
    if (!isOpen) {
      setDangerOption(null);
    }
  }, [isOpen]);

  return (
    <>
      <Confirmation
        collection={Collection.PROJECTS}
        resource="settings"
        onClose={onClose}
        isOpen={isOpen}
        action={dangerOption}
      />
      <VStack p={4} width="full" alignItems="start">
        <Heading fontSize="2xl">Danger Zone</Heading>
        <VStack p={4} gap={4} width="full" borderRadius="md" borderWidth="1px" borderColor="red.400">
          {dangerZoneOptions.map(({ title, description, buttonLabel }, index) => (
            <HStack
              key={title}
              width="full"
              justifyContent="space-between"
              borderBottomWidth="1px"
              borderBottomColor="gray.300"
              pb={4}
            >
              <VStack width="full" alignItems="start">
                <Text fontWeight="medium">{title}</Text>
                <Text color="gray.400">{description}</Text>
              </VStack>
              <Button
                minWidth="auto"
                onClick={() => openConfirmation(index)}
                color="red.500"
                _hover={{ borderColor: 'transparent', backgroundColor: 'red.600', color: 'white' }}
                _active={{ borderColor: 'transparent', backgroundColor: 'red.600', color: 'white' }}
                _focus={{ borderColor: 'transparent', backgroundColor: 'red.600', color: 'white' }}
              >
                {buttonLabel}
              </Button>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </>
  );
};

export default DangerZone;

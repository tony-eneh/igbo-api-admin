import {
  Button,
  HStack,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  Textarea,
  useToast,
  VStack,
} from '@chakra-ui/react';
import React, { ReactElement, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LuGroup } from 'react-icons/lu';
import useViewableSections from 'src/hooks/useViewableSections';
import Collection from 'src/shared/constants/Collection';
import { postViewableSection } from 'src/shared/ProjectAPI';
import CreateViewableSectionResolver from './CreateViewableSectionResolver';

const CreateViewableSectionModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
    },
    ...CreateViewableSectionResolver(),
    mode: 'onChange',
  });
  const { triggerRefetch } = useViewableSections();
  const toast = useToast();

  const onSubmit = async (data: { title: string; description: '' }) => {
    setIsLoading(true);
    try {
      await postViewableSection(data);
      triggerRefetch();
      toast({
        title: 'Success',
        position: 'top-right',
        variant: 'left-accent',
        description: `Created new group ${data.title}`,
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
      onClose();
    } catch (err) {
      toast({
        title: 'Error',
        position: 'top-right',
        variant: 'left-accent',
        description: 'Unable to create a new group',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader pb={0}>Create New Group</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Text>
            Create a group to divide your dataset into manageable subgroups. Contributors can be assigned to particular
            groups, ensuring they only have access to the data relevant to their tasks. You can assign groups to
            contributors by visiting your{' '}
            <Link textDecoration="underline" color="blue.400" href={`#/${Collection.USERS}`}>
              Members
            </Link>{' '}
            list.
          </Text>

          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack alignItems="start" width="full" gap={4}>
              <VStack alignItems="start" width="full" gap={2}>
                <Text fontWeight="medium">Title</Text>
                <Input name="title" {...register('title')} placeholder="Group name" />
                {errors.title && <Text className="error">Project title is required</Text>}
              </VStack>
              <VStack alignItems="start" width="full" gap={2}>
                <Text fontWeight="medium">Description</Text>
                <Textarea name="description" {...register('description')} placeholder="Group description" />
              </VStack>
              <HStack width="full" justifyContent="end">
                <Button
                  variant="primary"
                  type="submit"
                  borderColor="black"
                  isLoading={isLoading}
                  rightIcon={<LuGroup />}
                  _hover={{ backgroundColor: 'black' }}
                  _active={{ backgroundColor: 'black' }}
                  _focus={{ backgroundColor: 'black' }}
                >
                  Create group
                </Button>
              </HStack>
            </VStack>
          </form>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default CreateViewableSectionModal;

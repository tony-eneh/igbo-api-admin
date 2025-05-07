import {
  Button,
  Flex,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useToast,
} from '@chakra-ui/react';
import { joiResolver } from '@hookform/resolvers/joi';
import React, { ReactElement, useState } from 'react';
import { useForm } from 'react-hook-form';
import DataSourceProductType from 'src/backend/shared/constants/DataSourceProductType';
import DataSourcePurposeType from 'src/backend/shared/constants/DataSourcePurposeType';
import { RelationalDataSourceSchema } from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings/RelationalDataSourceSchema';
import Views from 'src/shared/constants/Views';
import { postRelationalDataSource, selectRelationalDataSource } from 'src/shared/DataSourceAPI';

const RelationalDataSourceModal = ({
  view,
  isOpen,
  onClose,
}: {
  view: Views;
  isOpen: boolean;
  onClose: () => void;
}): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      product: DataSourceProductType.POSTGRESQL,
      purpose: DataSourcePurposeType.HOSTING,
      uri: '',
    },
    resolver: joiResolver(RelationalDataSourceSchema),
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      if (view === Views.CREATE) {
        await postRelationalDataSource(data);
      } else if (view === Views.EDIT) {
        await selectRelationalDataSource(data);
      }
      onClose();
    } catch (err) {
      toast({
        title: `Unable to ${view === Views.CREATE ? 'create' : 'update'} data source`,
        description: err?.response?.data?.message || err?.response?.data?.error || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose} onEsc={onClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader>
          {view === Views.CREATE ? 'Create Relational Data Source' : 'Update Relational Data Source'}
        </ModalHeader>
        <Text px="6">
          {view === Views.CREATE
            ? 'Provide information about your data source to use it in your project.'
            : 'Update your data source'}
        </Text>
        <form onSubmit={handleSubmit(onSubmit)}>
          {view === Views.CREATE ? (
            <ModalBody>
              <Flex flexDirection="column" gap="2">
                <Text fontWeight="medium">Title</Text>
                <Input placeholder="Data source nickname" {...register('title')} />
                {errors.title && <Text className="error">Title is required</Text>}

                <Text fontWeight="medium">URL</Text>
                <Input placeholder="URL to your PostgreSQL" {...register('uri')} />
                {errors.uri && <Text className="error">URL is required</Text>}
              </Flex>
            </ModalBody>
          ) : (
            <ModalBody>updating relational data source</ModalBody>
          )}

          <ModalFooter>
            <Button mr={3} variant="primary" type="submit" isLoading={isLoading}>
              {view === Views.CREATE ? 'Create' : 'Save'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default RelationalDataSourceModal;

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
import { ObjectDataSourceSchema } from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings/ObjectDataSourceSchema';
import Views from 'src/shared/constants/Views';
import { postObjectDataSource, selectObjectDataSource } from 'src/shared/DataSourceAPI';

const ObjectDataSourceModal = ({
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
      product: DataSourceProductType.S3,
      purpose: DataSourcePurposeType.HOSTING,
      bucket: '',
      region: '',
      accessKey: '',
      secretAccessKey: '',
    },
    resolver: joiResolver(ObjectDataSourceSchema),
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      if (view === Views.CREATE) {
        await postObjectDataSource(data);
      } else if (view === Views.EDIT) {
        await selectObjectDataSource(data);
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
        <ModalHeader>{view === Views.CREATE ? 'Create Object Data Source' : 'Update Object Data Source'}</ModalHeader>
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

                <Text fontWeight="medium">AWS Bucket</Text>
                <Input placeholder="AWS Access Key" {...register('bucket')} />
                {errors.uri && <Text className="error">Bucket is required</Text>}

                <Text fontWeight="medium">AWS Region</Text>
                <Input placeholder="AWS Access Key" {...register('region')} />
                {errors.uri && <Text className="error">Region is required</Text>}

                <Text fontWeight="medium">AWS Access Key</Text>
                <Input placeholder="AWS Access Key" {...register('accessKey')} />
                {errors.accessKey && <Text className="error">Access Key is required</Text>}

                <Text fontWeight="medium">AWS Secret Access Key</Text>
                <Input placeholder="AWS Secret Access Key" {...register('secretAccessKey')} />
                {errors.secretAccessKey && <Text className="error">Secret Access Key required</Text>}
              </Flex>
            </ModalBody>
          ) : (
            <ModalBody>updating object data source</ModalBody>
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

export default ObjectDataSourceModal;

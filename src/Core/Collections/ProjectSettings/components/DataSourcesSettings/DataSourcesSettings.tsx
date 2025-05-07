import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  IconButton,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  VStack,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import { LuCheck, LuCheckCheck, LuEllipsisVertical, LuTrash2 } from 'react-icons/lu';
import { ObjectDataSource, RelationalDataSource } from 'src/backend/controllers/utils/interfaces';
import DataSourceActionType from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings/DataSourceActionType';
import ObjectDataSourceModal from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings/ObjectDataSourceModal';
import RelationalDataSourceModal from 'src/Core/Collections/ProjectSettings/components/DataSourcesSettings/RelationalDataSourceModal';
import Confirmation from 'src/shared/components/Confirmation';
import Collection from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';
import {
  deleteObjectDataSource,
  deleteRelationalDataSource,
  getObjectDataSources,
  getRelationalDataSources,
  putObjectDataSource,
  putRelationalDataSource,
} from 'src/shared/DataSourceAPI';

const DataSourcesSettings = (): ReactElement => {
  const {
    isOpen: isRelationalDataSourceOpen,
    onOpen: onOpenRelationalDataSource,
    onClose: onCloseRelationalDataSource,
  } = useDisclosure();
  const {
    isOpen: isObjectDataSourceOpen,
    onOpen: onOpenObjectDataSource,
    onClose: onCloseObjectDataSource,
  } = useDisclosure();
  const { isOpen: isConfirmationModalOpen, onOpen: onOpenConfirmationModal } = useDisclosure();
  const [relationalDataSources, setRelationalDataSources] = useState<RelationalDataSource[]>([]);
  const [objectDataSources, setObjectDataSources] = useState<ObjectDataSource[]>([]);
  const [actionType, setActionType] = useState<DataSourceActionType>();
  const [dataSourceType, setDataSourceType] = useState<
    Collection.RELATIONAL_DATA_SOURCES | Collection.OBJECT_DATA_SOURCES
  >();
  const [record, setRecord] = useState<{ id: string }>();
  const toast = useToast();

  const fetchAndSetRelationalDataSources = async () => {
    try {
      setRelationalDataSources(await getRelationalDataSources());
    } catch (err) {
      toast({
        title: 'Unable to get relational data sources',
        description: err?.response?.data?.message || err?.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const fetchAndSetObjectDataSources = async () => {
    try {
      setObjectDataSources(await getObjectDataSources());
    } catch (err) {
      toast({
        title: 'Unable to get object data sources',
        description: err?.response?.data?.message || err?.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  const actionMap = {
    [Collection.RELATIONAL_DATA_SOURCES]: {
      [DataSourceActionType.SELECT]: {
        type: 'selectRelationalDataSource',
        title: 'Select Data Source',
        content: `Are you sure you want to select this data source? 
          If you are switching from another data source you 
          will no longer see that data since you will be 
          using a new data source.`,
        executeAction: async () => {
          try {
            await putRelationalDataSource(record.id);
            toast({
              title: 'Success',
              description: 'Selected this data source',
              status: 'success',
              duration: 4000,
              isClosable: true,
            });
            await fetchAndSetRelationalDataSources();
          } catch (err) {
            toast({
              title: `Unable to select data source`,
              description: err?.response?.data?.message || err?.message,
              status: 'error',
              duration: 4000,
              isClosable: true,
            });
          }
        },
      },
      [DataSourceActionType.DELETE]: {
        type: 'deleteRelationalDataSource',
        title: 'Delete Data Source',
        content: `Are you sure you want to delete this data source? 
          Deleting a data source does not delete your project data. 
          Instead it will delete the connection your project on 
          Sabbi has to the data source.`,
        executeAction: async () => {
          try {
            await deleteRelationalDataSource(record.id);
            toast({
              title: 'Success',
              description: 'Deleted this data source',
              status: 'success',
              duration: 4000,
              isClosable: true,
            });
            await fetchAndSetRelationalDataSources();
          } catch (err) {
            toast({
              title: `Unable to select data source`,
              description: err?.response?.data?.message || err?.message,
              status: 'error',
              duration: 4000,
              isClosable: true,
            });
          }
        },
      },
    },
    [Collection.OBJECT_DATA_SOURCES]: {
      [DataSourceActionType.SELECT]: {
        type: 'selectObjectDataSource',
        title: 'Select Data Source',
        content: `Are you sure you want to select this data source? 
          If you are switching from another data source you 
          will no longer see that data since you will be 
          using a new data source.`,
        executeAction: async () => {
          try {
            await putObjectDataSource(record.id);
            toast({
              title: 'Success',
              description: 'Selected this data source',
              status: 'success',
              duration: 4000,
              isClosable: true,
            });
            await fetchAndSetObjectDataSources();
          } catch (err) {
            toast({
              title: `Unable to select data source`,
              description: err?.response?.data?.message || err?.message,
              status: 'error',
              duration: 4000,
              isClosable: true,
            });
          }
        },
      },
      [DataSourceActionType.DELETE]: {
        type: 'deleteObjectDataSource',
        title: 'Delete Data Source',
        content: `Are you sure you want to delete this data source? 
          Deleting a data source does not delete your project data. 
          Instead it will delete the connection your project on 
          Sabbi has to the data source.`,
        executeAction: async () => {
          try {
            await deleteObjectDataSource(record.id);
            toast({
              title: 'Success',
              description: 'Deleted this data source',
              status: 'success',
              duration: 4000,
              isClosable: true,
            });
            await fetchAndSetObjectDataSources();
          } catch (err) {
            toast({
              title: `Unable to select data source`,
              description: err?.response?.data?.message || err?.message,
              status: 'error',
              duration: 4000,
              isClosable: true,
            });
          }
        },
      },
    },
  };

  const handleCloseConfirmation = () => {
    setActionType(undefined);
    setDataSourceType(undefined);
    setRecord(undefined);
  };

  const handleOpenConfirmationModal = ({
    dataSourceType: selectedDataSource,
    actionType: selectedActionType,
    record: selectedRecord,
  }: {
    dataSourceType: Collection.RELATIONAL_DATA_SOURCES | Collection.OBJECT_DATA_SOURCES;
    actionType: DataSourceActionType;
    record: { id: string };
  }) => {
    setActionType(selectedActionType);
    setDataSourceType(selectedDataSource);
    setRecord(selectedRecord);
    onOpenConfirmationModal();
  };

  useEffect(() => {
    fetchAndSetRelationalDataSources();
  }, [isRelationalDataSourceOpen]);

  useEffect(() => {
    fetchAndSetObjectDataSources();
  }, [isObjectDataSourceOpen]);
  return (
    <>
      {actionMap[dataSourceType]?.[actionType] ? (
        <Confirmation
          collection={Collection.RELATIONAL_DATA_SOURCES}
          resource={Collection.DATA_DUMP}
          action={actionMap[dataSourceType][actionType]}
          onClose={handleCloseConfirmation}
          isOpen={isConfirmationModalOpen}
          view={Views.SHOW}
          showToast={false}
        />
      ) : null}
      <RelationalDataSourceModal
        isOpen={isRelationalDataSourceOpen}
        onClose={onCloseRelationalDataSource}
        view={Views.CREATE}
      />
      <ObjectDataSourceModal isOpen={isObjectDataSourceOpen} onClose={onCloseObjectDataSource} view={Views.CREATE} />
      <VStack gap={12} p="4" align="start">
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="2">
            <Heading fontSize="2xl">Data Sources</Heading>
            <Text fontWeight="medium">Add data sources for your project here. </Text>
          </Flex>
          <Flex flexDirection="column" gap="2">
            <Flex flexDirection={{ base: 'column', md: 'row' }} justifyContent="space-between" marginTop={4} gap={4}>
              <Flex direction="column" gap="2" flex={2}>
                <Heading fontSize="xl">Relational Data Sources</Heading>
                <Text fontFamily="Silka">
                  Relational data sources host all text data within your project, including sentences, metadata, and
                  links to audio recordings.
                </Text>
              </Flex>
              <Button flex={1} onClick={onOpenRelationalDataSource} minWidth="auto" variant="primary">
                Add Relational Data Source
              </Button>
            </Flex>
            <Grid
              templateColumns={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
              marginTop={4}
              gap={4}
            >
              {(relationalDataSources || []).map(({ id, title, uri, selected }) => (
                <Box
                  key={id.toString()}
                  borderRadius="md"
                  padding="4"
                  boxShadow="md"
                  cursor="default"
                  {...(selected
                    ? {
                        borderWidth: 2,
                        borderColor: 'var(--chakra-colors-blue-200)',
                        borderStyle: 'solid',
                      }
                    : {})}
                >
                  <Flex flexDirection="row" justifyContent="space-between">
                    <Flex flexDirection="column" gap="1">
                      <Flex flexDirection="row" alignItems="center" gap="2">
                        {selected ? <LuCheck color="var(--chakra-colors-blue-200)" /> : null}
                        <Text fontSize="lg" fontWeight="bold" userSelect="none">
                          {title}
                        </Text>
                      </Flex>
                      <Text fontSize="md" fontFamily="monospace" userSelect="none">
                        {`${uri}...`}
                      </Text>
                    </Flex>
                    <Menu>
                      <MenuButton as={IconButton} variant="ghost" icon={<LuEllipsisVertical />} />
                      <MenuList>
                        <MenuItem
                          gap="2"
                          onClick={() =>
                            handleOpenConfirmationModal({
                              dataSourceType: Collection.RELATIONAL_DATA_SOURCES,
                              actionType: DataSourceActionType.SELECT,
                              record: { id: id.toString() },
                            })
                          }
                        >
                          <LuCheckCheck />
                          Mark as selected
                        </MenuItem>
                        <MenuItem
                          gap="2"
                          onClick={() =>
                            handleOpenConfirmationModal({
                              dataSourceType: Collection.RELATIONAL_DATA_SOURCES,
                              actionType: DataSourceActionType.DELETE,
                              record: { id: id.toString() },
                            })
                          }
                        >
                          <LuTrash2 />
                          Delete
                        </MenuItem>
                      </MenuList>
                    </Menu>
                  </Flex>
                </Box>
              ))}
            </Grid>
          </Flex>
          <Flex flexDirection="column" gap="2">
            <Flex flexDirection={{ base: 'column', md: 'row' }} justifyContent="space-between" marginTop={4} gap={4}>
              <Flex direction="column" gap="2" flex={2}>
                <Heading fontSize="xl">Object Data Sources</Heading>
                <Text fontFamily="Silka">Object data sources host all rich media data such as raw audio files.</Text>
              </Flex>
              <Button flex={1} onClick={onOpenObjectDataSource} minWidth="auto" variant="primary">
                Add Object Data Source
              </Button>
            </Flex>
            <Grid
              templateColumns={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
              marginTop={4}
              gap={4}
            >
              {(objectDataSources || []).map(({ id, title, bucket, region, accessKey, secretAccessKey, selected }) => (
                <Box
                  key={id.toString()}
                  borderRadius="md"
                  padding="4"
                  boxShadow="md"
                  cursor="default"
                  {...(selected
                    ? {
                        borderWidth: 2,
                        borderColor: 'var(--chakra-colors-blue-200)',
                        borderStyle: 'solid',
                      }
                    : {})}
                >
                  <Flex flexDirection="row" justifyContent="space-between">
                    <Flex flexDirection="column" gap="1">
                      <Flex flexDirection="row" alignItems="center" gap="2">
                        {selected ? <LuCheck color="var(--chakra-colors-blue-200)" /> : null}
                        <Text fontSize="lg" fontWeight="bold" userSelect="none">
                          {title}
                        </Text>
                      </Flex>
                      <Text fontSize="md" fontFamily="monospace" userSelect="none">
                        {bucket}
                      </Text>
                      <Text fontSize="md" fontFamily="monospace" userSelect="none">
                        {region}
                      </Text>
                      <Text fontSize="md" fontFamily="monospace" userSelect="none">
                        {`${accessKey}...`}
                      </Text>
                      <Text fontSize="md" fontFamily="monospace" userSelect="none">
                        {`${secretAccessKey}...`}
                      </Text>
                    </Flex>
                    <Menu>
                      <MenuButton as={IconButton} variant="ghost" icon={<LuEllipsisVertical />} />
                      <MenuList>
                        <MenuItem
                          gap="2"
                          onClick={() =>
                            handleOpenConfirmationModal({
                              dataSourceType: Collection.OBJECT_DATA_SOURCES,
                              actionType: DataSourceActionType.SELECT,
                              record: { id: id.toString() },
                            })
                          }
                        >
                          <LuCheckCheck />
                          Mark as selected
                        </MenuItem>
                        <MenuItem
                          gap="2"
                          onClick={() =>
                            handleOpenConfirmationModal({
                              dataSourceType: Collection.OBJECT_DATA_SOURCES,
                              actionType: DataSourceActionType.DELETE,
                              record: { id: id.toString() },
                            })
                          }
                        >
                          <LuTrash2 />
                          Delete
                        </MenuItem>
                      </MenuList>
                    </Menu>
                  </Flex>
                </Box>
              ))}
            </Grid>
          </Flex>
        </Flex>
      </VStack>
    </>
  );
};

export default DataSourcesSettings;

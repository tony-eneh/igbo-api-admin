import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Box,
  Button,
  Collapse,
  Heading,
  HStack,
  Link,
  SlideFade,
  Text,
  ToastId,
  Tooltip,
  useToast,
  VStack,
} from '@chakra-ui/react';
import { compact } from 'lodash';
import React, { ReactElement, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LuExternalLink, LuHardDriveUpload } from 'react-icons/lu';
import Select from 'react-select';
import { ExampleClientData } from 'src/backend/controllers/utils/interfaces';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import SentenceTypeEnum from 'src/backend/shared/constants/SentenceTypeEnum';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import { ImportOptions, ImportOptionsLabels } from 'src/Core/Collections/DataDump/components/ImportOptions';
import SideInstructions from 'src/Core/Collections/DataDump/components/SideInstructions';
import { FileDataType } from 'src/Core/Collections/TextImages/types';
import { JOIN_SLACK_URL } from 'src/Core/constants';
import { Confirmation } from 'src/shared/components';
import ViewableSectionsDropdown from 'src/shared/components/ViewableSectionsDropdown';
import actionsMap from 'src/shared/constants/actionsMap';
import Collections from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';
import { FilePicker } from 'src/shared/primitives';
import type StatusType from './StatusType';
import UploadStatus from './UploadStats';

const importOptions = [
  ImportOptionsLabels[ImportOptions.PLAIN_TEXT],
  ImportOptionsLabels[ImportOptions.JSON],
  ImportOptionsLabels[ImportOptions.CSV],
];

type SentenceData = {
  igbo: string;
  origin?: SuggestionSourceEnum;
  type?: SentenceTypeEnum;
};

const isDataCollectionLink = `${window.location.origin}/#/exampleSuggestions`;

const DataDump = (): ReactElement => {
  const [sentences, setSentences] = useState<Pick<ExampleClientData, 'source' | 'translations'>[]>([]);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [successes, setSuccesses] = useState<StatusType[][]>([]);
  const [failures, setFailures] = useState([]);
  const [fileData, setFileData] = useState<SentenceData[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingComplete, setIsUploadingComplete] = useState(false);
  const [selectedDataSource, setSelectedDataSource] = useState<ImportOptions>(null);
  const [clearFilePickerSignal, setClearFilePickerSignal] = useState(false);
  const [viewableSectionIds, setViewableSectionIds] = useState([]);
  const toast = useToast();
  const toastIdRef = React.useRef<ToastId | undefined>(undefined);
  const isDataPresent = sentences.length;
  const action = {
    ...actionsMap.BulkUploadExamples,
    content:
      `Are you sure you want to upload ${sentences.length} sentences at once? ` +
      'This will take a few minutes to complete.',
    executeAction: async ({ data, onProgressSuccess, onProgressFailure }) => {
      setIsUploading(true);
      try {
        await actionsMap.BulkUploadExamples.executeAction({
          data,
          onProgressSuccess,
          onProgressFailure,
        });
      } finally {
        setIsUploading(false);
        setIsUploadingComplete(true);
      }
    },
  };

  const {
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: 'onChange',
  });

  const handleFileSelect = (e: FileDataType) => {
    let updatedSentences = [];
    if (selectedDataSource === ImportOptions.PLAIN_TEXT) {
      updatedSentences = compact(
        e.fileContent.split('\n').map((line) => ({
          source: {
            text: (line || '').trim(),
            language: null,
          },
          translations: [],
        })),
      );
    } else if (selectedDataSource === ImportOptions.JSON) {
      updatedSentences = compact(
        (JSON.parse(e.fileContent) as any[]).map(({ source, translations }) => ({
          source: {
            text: (source.text || '').trim(),
            language: source.language || null,
            pronunciations: source.pronunciations || [],
          },
          translations: translations.map((translation) => ({
            text: (translation.text || '').trim(),
            language: translation.language || null,
            pronunciations: translation.pronunciations || [],
          })),
        })),
      );
    } else if (selectedDataSource === ImportOptions.CSV) {
      updatedSentences = compact(
        e.fileContent.split('\n').map((line, index) => {
          if (index === 0) {
            return null;
          }
          const [sourceText, sourceLanguage, translationText, translationLanguage] = line.split(',');
          return {
            source: {
              text: (sourceText || '').trim(),
              language: sourceLanguage || null,
            },
            translations: [
              {
                text: (translationText || '').trim(),
                language: translationLanguage || null,
              },
            ],
          };
        }),
      );
    }
    setSentences(updatedSentences);
  };

  const handleLanguageSelection = ({ value }: { value: LanguageEnum }) => {
    const updatedSentences = sentences.map(({ source, translations }) => ({
      source: {
        ...source,
        language: value,
      },
      translations: translations.map((translation) => ({
        ...translation,
        language: value,
      })),
    }));
    setSentences(updatedSentences);
  };

  const onProgressSuccess = (message) => {
    const updatedSuccesses = [...successes];
    updatedSuccesses.push(message);
    setSuccesses((prevSuccesses) => {
      const updatedSuccesses = [...prevSuccesses];
      updatedSuccesses.push(message);
      return updatedSuccesses;
    });
  };

  const onProgressFailure = (message) => {
    const updatedFailures = [...failures];
    updatedFailures.push(message);
    setFailures(updatedFailures);
    const toastMessage = {
      title: 'Batch upload failed',
      description: message?.response?.data?.error || 'Bulk upload for a batch has failed.',
      status: 'error' as const,
      duration: 4000,
      isClosable: true,
    };

    if (toastIdRef.current) {
      toast.update(toastIdRef.current, toastMessage);
    }

    if (!toastIdRef.current) {
      toastIdRef.current = toast(toastMessage);
    }
  };

  const handleCloseConfirmation = () => {
    setIsConfirmationOpen(false);
    setSuccesses([]);
    setFailures([]);
  };

  const onSubmit = async () => {
    try {
      setIsConfirmationOpen(true);
    } catch (err) {
      toast({
        title: 'An error occurred',
        description: 'Unable to submit bulk upload sentences request.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    const updatedFileData = [...fileData];
    setFileData(updatedFileData);
  }, []);

  useEffect(() => {
    setSentences([]);
    setIsUploadingComplete(false);
    setClearFilePickerSignal(true);
    toastIdRef.current = null;
  }, [selectedDataSource]);

  return (
    <>
      <Confirmation
        collection={Collections.DATA_DUMP}
        resource={Collections.DATA_DUMP}
        action={action}
        onClose={handleCloseConfirmation}
        isOpen={isConfirmationOpen}
        view={Views.SHOW}
        actionHelpers={{
          data: { sentences, viewableSectionIds },
          onProgressFailure,
          onProgressSuccess,
        }}
      />
      <HStack height="calc(100vh - 74px)" width="full" gap={2} alignItems="start">
        <Box className="space-y-3" width="full" height="full" p={4}>
          <Heading>Import Data</Heading>
          <HStack
            width="full"
            height="full"
            justifyContent="space-between"
            alignItems="start"
            gap={6}
            mb={{ base: 12, lg: '' }}
          >
            <VStack alignItems="start" width="full" maxWidth="700px" gap={4} pb={20}>
              <Text fontFamily="Silka">Choose from the following data source to import your project data.</Text>
              <Heading fontSize="lg">Data sources</Heading>
              <Box width="full" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {importOptions.map(({ value, label, icon }) => (
                  <HStack
                    p={4}
                    borderRadius="md"
                    boxShadow="md"
                    _hover={{ boxShadow: 'lg', borderColor: selectedDataSource === value ? 'black' : 'gray.400' }}
                    cursor="pointer"
                    borderWidth="2px"
                    borderColor={selectedDataSource === value ? 'black' : 'white'}
                    transition="all .1s ease"
                    onClick={() => setSelectedDataSource(value)}
                    gap={2}
                  >
                    {icon}
                    <Text userSelect="none" fontWeight="medium">
                      {label}
                    </Text>
                  </HStack>
                ))}
              </Box>

              <SlideFade in={Boolean(selectedDataSource)} className="w-full">
                <Text fontSize="sm" fontWeight="bold" fontFamily="Silka">
                  View all uploaded sentences by viewing the{' '}
                  <Link href={isDataCollectionLink} color="blue.500">
                    Sentence Drafts list
                  </Link>
                  .
                </Text>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <VStack alignItems="start" width="full" gap={4}>
                    <VStack alignItems="start" gap={0} width="full">
                      <FilePicker
                        type={selectedDataSource}
                        onFileSelect={handleFileSelect}
                        className="w-full"
                        clearFilePickerSignal={clearFilePickerSignal}
                        setClearFilePickerSignal={setClearFilePickerSignal}
                      />
                      {sentences.length ? (
                        <Alert status="info">
                          <AlertIcon />
                          <AlertTitle>Sentences detected.</AlertTitle>
                          <AlertDescription>Total sentences to be uploaded: {sentences.length}</AlertDescription>
                        </Alert>
                      ) : null}
                    </VStack>
                    <Collapse in={selectedDataSource === ImportOptions.PLAIN_TEXT}>
                      <VStack alignItems="start" gap={4} width="full">
                        <Text fontWeight="medium">Language</Text>
                        <VStack alignItems="start" gap={0} width="full">
                          <Select
                            className="w-full"
                            isDisabled={!isDataPresent}
                            placeholder="Select the sentences' language"
                            options={Object.values(LanguageLabels).filter(
                              (label) => label.value !== LanguageEnum.UNSPECIFIED,
                            )}
                            onChange={handleLanguageSelection}
                          />
                        </VStack>
                        <Text fontSize="xs" color="gray.600">
                          Don&apos;t see your language? Request to support a new language via our{' '}
                          <Link href={JOIN_SLACK_URL} target="_blank" textDecoration="underline">
                            Slack
                            <LuExternalLink className="ml-1 inline" />
                          </Link>
                          .
                        </Text>
                        {errors.language && <Text className="error">Language is required.</Text>}
                      </VStack>
                    </Collapse>
                    <VStack alignItems="start" gap={2} width="full">
                      <ViewableSectionsDropdown isDisabled={!isDataPresent} onChange={setViewableSectionIds} />
                    </VStack>
                    <Button
                      type="submit"
                      variant="primary"
                      _hover={{ backgroundColor: 'black' }}
                      _active={{ backgroundColor: 'black' }}
                      _focus={{ backgroundColor: 'black' }}
                      isDisabled={!isDataPresent}
                      isLoading={isUploading}
                      rightIcon={<LuHardDriveUpload />}
                    >
                      Upload sentences
                    </Button>
                    {isUploading ? (
                      <Text fontSize="sm" color="gray.600">
                        Don&apos;t leave this page while uploading data.
                      </Text>
                    ) : null}
                  </VStack>
                </form>
                {Boolean(isUploading || isUploadingComplete) ? (
                  <Accordion allowMultiple width="full" my={6} borderColor="transparent">
                    <AccordionItem>
                      <Tooltip label="Result statues statuses from the bulk upload.">
                        <AccordionButton>
                          <Box className="w-full flex flex-row items-center">
                            <Text fontWeight="bold">Bulk sentence upload results</Text>
                            <AccordionIcon />
                          </Box>
                        </AccordionButton>
                      </Tooltip>
                      <AccordionPanel>
                        {successes.map((success, index) => (
                          <UploadStatus statuses={success} index={index} />
                        ))}
                      </AccordionPanel>
                    </AccordionItem>
                  </Accordion>
                ) : null}
              </SlideFade>
            </VStack>
          </HStack>
        </Box>
        {selectedDataSource ? <SideInstructions markdown={ImportOptionsLabels[selectedDataSource].markdown} /> : null}
      </HStack>
    </>
  );
};

export default DataDump;

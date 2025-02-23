import { Badge, Button, Heading, Input, Link, Text, Textarea, useToast, VStack } from '@chakra-ui/react';
import { assign, compact, flow } from 'lodash';
import React, { ReactElement, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { LuArrowRight, LuExternalLink } from 'react-icons/lu';
import Select from 'react-select';
import EntityStatus from 'src/backend/shared/constants/EntityStatus';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import LicenseType from 'src/backend/shared/constants/LicenseType';
import ProjectLabels from 'src/backend/shared/constants/ProjectLabels';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import VisibilityType from 'src/backend/shared/constants/VisibilityType';
import { REQUEST_LANGUAGE_FORM_URL } from 'src/Core/constants';
import { postProject } from 'src/shared/ProjectAPI';
import navigateToProject from 'src/shared/utils/navigateToProject';
import CreateProjectResolver from './CreateProjectResolver';

const transformTypes = (data) => assign(data, { types: compact(data.types.map((type) => type.value)) });
const transformLanguage = (data) =>
  assign(data, { languages: compact(data.languages.map((language) => language.value)) });
const injectDefaultValues = (data) =>
  assign(data, { status: EntityStatus.ACTIVE, visibility: VisibilityType.PRIVATE, license: LicenseType.UNSPECIFIED });

const CreateProjectSteps = (): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      types: [],
      languages: [],
      license: null,
    },
    ...CreateProjectResolver(),
    mode: 'onChange',
  });
  const toast = useToast();

  const cleanedDataPipeline = flow([transformTypes, transformLanguage, injectDefaultValues]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    const cleanedData = cleanedDataPipeline(data);
    try {
      const project = await postProject(cleanedData);
      navigateToProject(project.id.toString());
    } catch (err) {
      toast({
        title: 'Error',
        position: 'top-right',
        variant: 'left-accent',
        description: err?.response?.data?.error || 'Unable to create your project',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <VStack alignItems="start" width="full">
      <Heading>Let&apos;s create a new project</Heading>
      <Text>A project is your own private workspace where you can collect your own data with your team.</Text>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        <VStack alignItems="start" gap={4}>
          <VStack alignItems="start" width="full" gap={2}>
            <Text fontWeight="medium">Title</Text>
            <Input name="title" {...register('title')} />
            {errors.title && <Text className="error">Project title is required</Text>}
          </VStack>
          <VStack alignItems="start" width="full" gap={2}>
            <Text fontWeight="medium">Description</Text>
            <Textarea name="description" {...register('description')} />
          </VStack>
          {errors.description && <Text className="error">Project description is required</Text>}
          <VStack alignItems="start" width="full" gap={2}>
            <Text fontWeight="medium">Project types</Text>
            <Controller
              name="types"
              control={control}
              render={({ field: props }) => (
                <Select
                  {...props}
                  isMulti
                  className="w-full"
                  placeholder="Select all relevant project types"
                  formatOptionLabel={({ label, isNew }) => (
                    <Text>
                      {label}
                      {isNew ? (
                        <Badge ml={2} colorScheme="blue">
                          New
                        </Badge>
                      ) : null}
                    </Text>
                  )}
                  defaultValue={ProjectLabels.TEXT_AUDIO_ANNOTATION}
                  options={compact(
                    Object.values(ProjectLabels).map((value) => value.value !== ProjectType.UNSPECIFIED && value),
                  )}
                />
              )}
            />
          </VStack>
          {errors.types && <Text className="error">At least one project type is required</Text>}
          <VStack alignItems="start" width="full" gap={2}>
            <Text fontWeight="medium">Languages</Text>
            <Controller
              name="languages"
              control={control}
              render={({ field: props }) => (
                <Select
                  {...props}
                  isMulti
                  className="w-full"
                  placeholder="Select a language"
                  options={compact(
                    [{ value: 'request_language', label: 'Request a new language' }].concat(
                      Object.values(LanguageLabels).map((value) => value.value !== LanguageEnum.UNSPECIFIED && value),
                    ),
                  )}
                />
              )}
            />
            <Text fontSize="xs">
              Don&apos;t see a language?{' '}
              <Link href={REQUEST_LANGUAGE_FORM_URL} target="_blank" textDecoration="underline" gap={2}>
                Click here to request adding a new language to this list.
                <LuExternalLink style={{ display: 'inline-block' }} />
              </Link>
            </Text>
          </VStack>
          {errors.languages && <Text className="error">At least one language type is required</Text>}
          <VStack alignItems="start" width="full" gap={2}>
            <Text fontWeight="medium">License</Text>
            <Text fontSize="xs" color="gray.600">
              Learn more about copyright licenses{' '}
              <Link
                href="https://pitt.libguides.com/copyright/licenses"
                target="_blank"
                textDecoration="underline"
                gap={2}
              >
                here
                <LuExternalLink style={{ display: 'inline-block' }} />
              </Link>
              .
            </Text>
            <Controller
              name="license"
              control={control}
              render={({ field: props }) => (
                <Select
                  {...props}
                  className="w-full"
                  placeholder="Select a license"
                  options={compact(
                    Object.values(LicenseType)
                      .filter((license) => license !== LicenseType.UNSPECIFIED)
                      .map((value) => ({ label: value, value })),
                  )}
                />
              )}
            />
          </VStack>
          {errors.license && <Text className="error">A license is required.</Text>}
          <Button type="submit" rightIcon={<LuArrowRight />} isLoading={isLoading}>
            Create project
          </Button>
        </VStack>
      </form>
    </VStack>
  );
};

export default CreateProjectSteps;

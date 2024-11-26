import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Heading,
  HStack,
  Text,
  useDisclosure,
  VStack,
} from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import { FiDownloadCloud } from 'react-icons/fi';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import DataEntryFlow from 'src/Core/Dashboard/components/DataEntryFlow';
import ExportModal from 'src/Core/Dashboard/components/ExportModal';
import UserGuideBanner from 'src/Core/Dashboard/components/UserGuideBanner';
import UserRoleBanner from 'src/Core/Dashboard/components/UserRoleBanner';
import { DataEntryFlowGroup } from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import generateGreetings from 'src/Core/Dashboard/components/utils/generateGreetings';
import { getDashboardOptions } from 'src/Core/Dashboard/utils/getDashboardOptions';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import useProject from 'src/hooks/useProject';
import useShowSelfIdentify from 'src/hooks/useShowSelfIdentify';
import { hasAdminOrMergerPermissions, hasPlatformAdminPermissions } from 'src/shared/utils/permissions';

export const DataEntryFlowGroupLabels = {
  [DataEntryFlowGroup.GET_STARTED]: {
    title: 'Get started',
    subtitle: 'Visit these section to get your project set up',
  },
  [DataEntryFlowGroup.CREATE_DATA]: {
    title: 'Create data',
    subtitle: 'Use these options to add ad-hoc data after your initial data import',
  },
  [DataEntryFlowGroup.EDIT_DATA]: {
    title: 'Edit data',
    subtitle: 'Use these sections to update and make edits to your existing data',
  },
};

const ProgressManager = ({ permissions }: { permissions: { permissions?: { role: UserRoles } } }): ReactElement => {
  const [errorMessage, setErrorMessage] = useState('');
  const [options, setOptions] = useState([]);
  const project = useProject();
  const isIgboAPIProject = useIsIgboAPIProject();
  const showSelfIdentify = useShowSelfIdentify();
  const { isOpen, onOpen, onClose } = useDisclosure();

  useEffect(() => {
    try {
      setOptions(getDashboardOptions({ project, permissions, isIgboAPIProject, showSelfIdentify }));
    } catch (err) {
      setErrorMessage(err.message);
    }
  }, []);

  return (
    <>
      <ExportModal isOpen={isOpen} onClose={onClose} />
      <VStack py={6} px={{ base: 6, md: 12 }} gap={4} alignItems="start">
        <HStack width="full" justifyContent="space-between">
          <VStack alignItems="left">
            <Heading as="h1">{generateGreetings()}</Heading>
            <Text fontWeight="medium" color="gray.500" fontFamily="Silka">
              Read through your User Guide and start completing tasks.
            </Text>
          </VStack>
          {!errorMessage &&
            hasPlatformAdminPermissions(
              permissions?.permissions,
              <Button variant="primary" leftIcon={<FiDownloadCloud />} onClick={onOpen}>
                Export
              </Button>,
            )}
        </HStack>
        <UserRoleBanner permissions={permissions?.permissions} />
        {!hasAdminOrMergerPermissions(permissions?.permissions, true) ? (
          <UserGuideBanner isIgboAPIProject={isIgboAPIProject} />
        ) : null}
        {errorMessage ? (
          <Alert status="error">
            <AlertIcon />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : options.length ? (
          <VStack width="full" gap={8}>
            {options.map(({ title, description, options }) => (
              <VStack key={title} width="full" alignItems="start">
                <VStack alignItems="start" width={{ base: 'full', md: '75%', lg: '50%' }}>
                  <Heading as="h2">{title}</Heading>
                  <Text>{description}</Text>
                </VStack>
                <Box className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4" width="full">
                  {options.map((option) => (
                    <DataEntryFlow key={option.options} {...option} />
                  ))}
                </Box>
              </VStack>
            ))}
          </VStack>
        ) : (
          <VStack alignItems="start" width="full">
            <Heading color="gray.400">No tasks available</Heading>
          </VStack>
        )}
      </VStack>
    </>
  );
};

export default ProgressManager;

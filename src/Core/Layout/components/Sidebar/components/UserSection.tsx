import { Alert, AlertIcon, Avatar, Divider, HStack, IconButton, Text, Tooltip, VStack } from '@chakra-ui/react';
import { getAuth } from 'firebase/auth';
import React, { forwardRef } from 'react';
import { useLogout } from 'react-admin';
import { FiLogOut } from 'react-icons/fi';
import UserRoleLabels from 'src/backend/shared/constants/UserRoleLabels';
import useShowSelfIdentify from 'src/hooks/useShowSelfIdentify';
import useUserProjectPermission from 'src/hooks/useUserProjectPermission';

const auth = getAuth();
const UserSection = forwardRef<HTMLDivElement>(
  // eslint-disable-next-line
  ({ toggleSidebar }: { toggleSidebar?: () => void }, ref): React.ReactElement => {
    const { currentUser } = auth;
    const userProjectPermission = useUserProjectPermission();
    const showSelfIdentify = useShowSelfIdentify();
    const logout = useLogout();

    const handleNavigateToProfile = () => {
      window.location.href = '#/profile?tab=Account';
      if (toggleSidebar) {
        toggleSidebar();
      }
    };

    return (
      <VStack
        ref={ref}
        alignItems="start"
        px={4}
        width="full"
        position="absolute"
        bottom={0}
        backgroundColor="white"
        borderTopRadius="sm"
      >
        {showSelfIdentify ? (
          <Alert status="warning" onClick={handleNavigateToProfile} cursor="pointer">
            <AlertIcon />{' '}
            <Text fontSize="sm" pointerEvents="none">
              Please click here to self-identify.
            </Text>
          </Alert>
        ) : null}
        {!showSelfIdentify ? <Divider /> : null}
        <HStack justifyContent="space-between" py={2} gap={2} width="full">
          <Tooltip label="View profile">
            <HStack gap={2} flex={8} onClick={handleNavigateToProfile} cursor="pointer">
              <Avatar
                src={currentUser?.photoURL}
                size="sm"
                bgGradient="linear(to-br, yellow.200, orange.500)"
                icon={<></>}
              />
              <VStack alignItems="start" spacing={0} pointerEvents="none">
                <Text fontWeight="bold" fontSize="sm">
                  {currentUser?.displayName}
                </Text>
                <Text fontSize="sm" color="gray.500" mt={0}>
                  {UserRoleLabels[userProjectPermission?.role]?.label}
                </Text>
              </VStack>
            </HStack>
          </Tooltip>

          <Tooltip label="Logout">
            <IconButton
              flex={2}
              height="fit-content"
              variant="ghost"
              aria-label="Logout button"
              icon={<FiLogOut size="22px" />}
              boxSize={3}
              backgroundColor="transparent"
              onClick={logout}
              _hover={{ backgroundColor: 'transparent' }}
              _active={{ backgroundColor: 'transparent' }}
              _focus={{ backgroundColor: 'transparent' }}
            />
          </Tooltip>
        </HStack>
      </VStack>
    );
  },
);

export default UserSection;

import {
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Heading,
  Text,
  VStack,
} from '@chakra-ui/react';
import React, { ReactElement, useState } from 'react';
import Select from 'react-select';
import ProjectUserRoles from 'src/backend/shared/constants/ProjectUserRoles';
import UserRoleLabels from 'src/backend/shared/constants/UserRoleLabels';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';

const RolesDrawer = ({
  isOpen,
  onClose,
  onSave,
  defaultRole,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (role: { value: UserRoles; label: string }) => void;
  defaultRole: UserRoles;
}): ReactElement => {
  const [userRole, setUserRole] = useState(UserRoleLabels[defaultRole]);

  const isIgboAPIProject = useIsIgboAPIProject();
  const options = Object.values(UserRoleLabels).filter(({ value }) =>
    !isIgboAPIProject ? ProjectUserRoles[value] : value !== UserRoles.PLATFORM_ADMIN,
  );

  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose} onEsc={onClose} size="lg">
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader>Change user role</DrawerHeader>

        <DrawerBody>
          <Select options={options} defaultValue={UserRoleLabels[defaultRole]} onChange={setUserRole} />
          <VStack alignItems="start" width="full" gap={4} my={6}>
            <Heading as="h2" fontSize="2xl">
              User Role Descriptions
            </Heading>
            {options.map(({ label, description }) => (
              <VStack alignItems="start" width="full" key={label} gap={2}>
                <Heading as="h3" fontSize="xl">
                  {label}
                </Heading>
                <Text>{description}</Text>
              </VStack>
            ))}
          </VStack>
        </DrawerBody>

        <DrawerFooter>
          <Button mr={3} onClick={() => onSave(userRole)}>
            Save
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default RolesDrawer;

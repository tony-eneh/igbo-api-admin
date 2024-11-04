import { Heading, Tooltip, chakra, useDisclosure } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuInfo } from 'react-icons/lu';
import UserRoleLabels from 'src/backend/shared/constants/UserRoleLabels';
import UserRoles from 'src/backend/shared/constants/UserRoles';

const UserRoleBanner = ({ permissions }: { permissions?: { role: UserRoles } }): ReactElement => {
  const { isOpen, onOpen, onToggle, onClose } = useDisclosure();

  return permissions ? (
    <Heading fontSize="xl">
      User Role:{' '}
      <Tooltip label={UserRoleLabels[permissions.role].description} isOpen={isOpen}>
        <chakra.span
          color="blue.600"
          fontWeight="medium"
          display="inline-flex"
          onMouseEnter={onOpen}
          onMouseLeave={onClose}
          onClick={onToggle}
        >
          {UserRoleLabels[permissions.role].label}
          <LuInfo size="16px" style={{ marginLeft: 'var(--chakra-sizes-2)', display: 'inline' }} />
        </chakra.span>
      </Tooltip>
    </Heading>
  ) : null;
};

export default UserRoleBanner;

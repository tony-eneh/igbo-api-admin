import {
  Button,
  HStack,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Tag,
  TagCloseButton,
  Text,
  Tooltip,
  VStack,
} from '@chakra-ui/react';
import { last } from 'lodash';
import React, { ReactElement, useState } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';
import ProjectUserRoles from 'src/backend/shared/constants/ProjectUserRoles';
import UserRoleLabels from 'src/backend/shared/constants/UserRoleLabels';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import ViewableSectionsDropdown from 'src/shared/components/ViewableSectionsDropdown';
import InfoTooltipLabel from 'src/shared/primitives/InfoTooltipLabel';

const validateEmail = (email) =>
  email.match(
    // eslint-disable-next-line max-len
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  );

const InviteMembersModal = ({
  isOpen,
  onInviteMember,
  onClose,
  isLoading,
}: {
  isOpen: boolean;
  onInviteMember: (data: { emails: string[]; role: UserRoles; viewableSectionIds: string[] }) => void;
  onClose: () => void;
  isLoading: boolean;
}): ReactElement => {
  const [emails, setEmails] = useState<string[]>([]);
  const [email, setEmail] = useState<string>('');
  const [role, setRole] = useState<UserRoles>(UserRoles.CROWDSOURCER);
  const [viewableSectionIds, setViewableSectionIds] = useState<string[]>([]);
  const isIgboAPIProject = useIsIgboAPIProject();

  const roleOptions = Object.values(UserRoleLabels).filter(({ value }) =>
    !isIgboAPIProject ? ProjectUserRoles[value] : value !== UserRoles.PLATFORM_ADMIN,
  );

  const handleRemoveEmail = (currentEmail: string) => {
    const emailIndex = emails.findIndex((email) => email === currentEmail);
    const updatedEmails = [...emails];
    updatedEmails.splice(emailIndex, 1);

    if (emailIndex !== -1) {
      setEmails(updatedEmails);
    }
  };

  const resetValues = () => {
    setEmails([]);
    setEmail('');
    setRole(UserRoles.CROWDSOURCER);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    resetValues();
    onInviteMember({ emails: emails.concat(email).filter((e) => Boolean(e)), role, viewableSectionIds });
  };

  const handleClose = () => {
    resetValues();
    onClose();
  };

  const isInviteButtonDisabled = emails.some((e) => !validateEmail(e)) || (email && !validateEmail(email));

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <ModalOverlay />
      <ModalContent>
        <form onSubmit={onSubmit}>
          <ModalHeader>Invite new members</ModalHeader>
          <Text fontSize="md" color="gray.500" px={6}>
            Provide a comma-separated list of emails of team members you would like to add.
          </Text>
          <ModalCloseButton />
          <ModalBody>
            <HStack
              gap={2}
              borderWidth="1px"
              borderColor="gray.400"
              borderRadius="md"
              p={emails.length ? 2 : 0}
              flexWrap="wrap"
            >
              {emails.map((e) => (
                <Tooltip label={!validateEmail(e) ? 'Invalid email' : ''}>
                  <Tag key={e} minWidth="auto" colorScheme={!validateEmail(e) ? 'red' : 'gray'}>
                    {e}
                    <TagCloseButton
                      onClick={() => handleRemoveEmail(e)}
                      className="tag-close-button"
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace') {
                          handleRemoveEmail(document.activeElement.parentElement.innerText);
                        }
                      }}
                    />
                  </Tag>
                </Tooltip>
              ))}
              <Input
                placeholder="Invite others by email"
                border="none"
                boxShadow="none"
                px={emails.length ? 1 : 2}
                value={email}
                onPaste={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const emails = e.clipboardData.getData('text');
                  const cleanedEmails = emails
                    .split(',')
                    .map((e) => e.trim())
                    .filter((e) => Boolean(e));
                  setEmails(cleanedEmails);
                }}
                onChange={(e) => setEmail(e.target.value || '')}
                onKeyDown={(e) => {
                  if (e.key === ',') {
                    e.preventDefault();
                    e.stopPropagation();
                    // Render previous email as badge
                    const updatedEmails = [...emails];
                    if (!updatedEmails.includes(email)) {
                      updatedEmails.push(email);
                      setEmails(updatedEmails);
                    }
                    setEmail('');
                  } else if (e.key === 'Backspace' && !email.length) {
                    e.preventDefault();
                    e.stopPropagation();
                    const tagCloseButton = last(
                      document.getElementsByClassName('tag-close-button'),
                    ) as HTMLButtonElement;
                    if (tagCloseButton) {
                      tagCloseButton.focus();
                    }
                  }
                }}
              />
            </HStack>
          </ModalBody>

          <ModalFooter mt={2}>
            <VStack alignItems="end" width="full" gap={4}>
              <HStack width="full" justifyContent="space-between" alignItems="end">
                <VStack alignItems="start">
                  <InfoTooltipLabel
                    label="Role"
                    tooltipLabel="Grant user access to specific 
                    tasks and data subsets through role-based permissions."
                  />
                  <Menu>
                    <MenuButton as={Button} rightIcon={<LuChevronDown />}>
                      {UserRoleLabels[role].label}
                    </MenuButton>
                    <MenuList>
                      {roleOptions.map(({ label, value }) => (
                        <MenuItem key={value} value={value} gap={2} onClick={() => setRole(value)}>
                          {label}
                          {role === value ? <LuCheck /> : null}
                        </MenuItem>
                      ))}
                    </MenuList>
                  </Menu>
                </VStack>
                <ViewableSectionsDropdown disableAddViewableSection onChange={setViewableSectionIds} />
              </HStack>
              <Button type="submit" isDisabled={isInviteButtonDisabled} isLoading={isLoading} variant="primary">
                Invite Members
              </Button>
            </VStack>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default InviteMembersModal;

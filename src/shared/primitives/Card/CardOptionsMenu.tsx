import { IconButton, Link, Menu, MenuButton, MenuItem, MenuList, useDisclosure, useToast } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { usePermissions } from 'react-admin';
import { LuCopy, LuExternalLink, LuFlag, LuMoreVertical } from 'react-icons/lu';
import useProject from 'src/hooks/useProject';
import ReportDocumentModal from 'src/shared/components/ReportDocumentModal';
import { handleSendDocumentReport } from 'src/shared/constants/actionsMap';
import copyToClipboard from 'src/shared/utils/copyToClipboard';
import { hasAtLeastCrowdsourcerPermissions, hasEditorPermissions } from 'src/shared/utils/permissions';

const CardOptionsMenu = ({ href }: { href?: string }): ReactElement => {
  const permissions = usePermissions();
  const isCrowdsourcer = hasAtLeastCrowdsourcerPermissions(permissions?.permissions, true);
  const isEditor = hasEditorPermissions(permissions?.permissions, true);
  const toast = useToast();
  const project = useProject();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleCopyToClipboard = () => {
    copyToClipboard({ copyText: href, successMessage: 'Copied resource link to clipboard' }, toast);
  };

  const handleConfirmDocumentReport = async ({ reason }: { reason: string }) => {
    try {
      await handleSendDocumentReport({ projectId: project.id.toString(), url: href, reason });
    } catch (err) {
      console.log(err);
    }
    toast({
      title: 'Success',
      description: 'Your document report has been sent',
      status: 'success',
      duration: 4000,
      isClosable: true,
    });
  };

  return (
    <>
      <ReportDocumentModal
        isOpen={isOpen}
        onReportDocument={handleConfirmDocumentReport}
        onClose={onClose}
        isLoading={false}
      />
      <Menu>
        <MenuButton
          position="absolute"
          top="0"
          right="0"
          as={IconButton}
          icon={<LuMoreVertical />}
          backgroundColor="transparent"
          variant="ghost"
          _hover={{ backgroundColor: 'transparent' }}
          _active={{ backgroundColor: 'transparent' }}
          _focus={{ backgroundColor: 'transparent' }}
        >
          Actions
        </MenuButton>
        <MenuList>
          {href && isEditor ? (
            <MenuItem>
              <Link href={href} target="_blank" gap={2}>
                <LuExternalLink />
                View Resource
              </Link>
            </MenuItem>
          ) : null}
          {href && isCrowdsourcer ? (
            <MenuItem onClick={handleCopyToClipboard} gap={2}>
              <LuCopy />
              Copy Resource Link
            </MenuItem>
          ) : null}
          <MenuItem gap={2} onClick={onOpen}>
            <LuFlag />
            Report a Problem
          </MenuItem>
        </MenuList>
      </Menu>
    </>
  );
};

export default CardOptionsMenu;

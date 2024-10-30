import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
} from '@chakra-ui/react';
import React, { ReactElement, useState } from 'react';

const ReportDocumentModal = ({
  isOpen,
  onReportDocument,
  onClose,
  isLoading,
}: {
  isOpen: boolean;
  onReportDocument: (data: { reason: string }) => void;
  onClose: () => void;
  isLoading: boolean;
}): ReactElement => {
  const [reason, setReason] = useState();

  const onSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onReportDocument({ reason });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <form onSubmit={onSubmit}>
          <ModalHeader>Report a Problem</ModalHeader>
          <Text fontSize="md" color="gray.500" px={6}>
            Please provide a reason why you are reporting this document.
          </Text>
          <ModalCloseButton />
          <ModalBody>
            <Input placeholder="Reason for reporting resource" onChange={(e) => setReason(e.target.value || '')} />
            <Text fontSize="sm">This report will be sent to your project&apos;s admins.</Text>
          </ModalBody>

          <ModalFooter>
            <Button type="submit" mr={3} isDisabled={!reason} isLoading={isLoading} variant="primary">
              Send report
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default ReportDocumentModal;

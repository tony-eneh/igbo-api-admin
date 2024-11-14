import {
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Spinner,
} from '@chakra-ui/react';
import React, { ReactElement, useEffect, useState } from 'react';
import ViewableSectionsDropdown from 'src/shared/components/ViewableSectionsDropdown';
import { getUserByFirebaseId } from 'src/shared/UserAPI';

const AssignedGroupsModal = ({
  isOpen,
  onClose,
  onSave,
  uid,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: ({ value }: { value: string[] }) => void;
  uid: string;
}): ReactElement => {
  const [isLoading, setIsLoading] = useState(false);
  const [viewableSectionIds, setViewableSectionIds] = useState([]);

  useEffect(() => {
    if (isOpen) {
      try {
        setIsLoading(true);
        (async () => {
          const user = await getUserByFirebaseId(uid);
          setViewableSectionIds(user.viewableSections.map((viewableSection) => viewableSection.id));
        })();
      } finally {
        setIsLoading(false);
      }
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} onEsc={onClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader>Edit assigned groups</ModalHeader>

        <ModalBody>
          {!isLoading ? (
            <ViewableSectionsDropdown onChange={setViewableSectionIds} defaultValue={viewableSectionIds} />
          ) : (
            <Spinner />
          )}
        </ModalBody>

        <ModalFooter>
          <Button mr={3} onClick={() => onSave({ value: viewableSectionIds })} variant="primary">
            Save
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AssignedGroupsModal;

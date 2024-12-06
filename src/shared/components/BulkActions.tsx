import { Box, Button, Text, useToast } from '@chakra-ui/react';
import React, { ReactElement, useState } from 'react';
import { useListContext, useRefresh } from 'react-admin';
import actionsMap from '../constants/actionsMap';
import Collection from '../constants/Collection';
import ConfirmModal from './ConfirmModal';

const BulkActions = ({ resource, selectedIds }: { resource?: Collection; selectedIds?: string[] }): ReactElement => {
  const refresh = useRefresh();
  const toast = useToast();
  const { onUnselectItems } = useListContext();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedAction, setSelectedAction] = useState({
    onConfirm: () => {},
    type: '',
    title: '',
    content: '',
  });

  const handleBulkDowngrade = () => {
    setSelectedAction({
      ...actionsMap.BulkDowngrade,
      onConfirm: async () => {
        try {
          setIsConfirming(true);
          await actionsMap.BulkDowngrade.executeAction({
            resource,
            ids: selectedIds,
          });

          toast({
            title: 'Success',
            description: actionsMap.BulkDowngrade.successMessage,
            status: 'success',
            position: 'top-right',
            variant: 'left-accent',
            duration: 4000,
            isClosable: true,
          });
          onUnselectItems();
          refresh();
        } catch (err) {
          toast({
            title: 'Error',
            description: 'Unable to downgrade documents',
            status: 'error',
            position: 'top-right',
            variant: 'left-accent',
            duration: 4000,
            isClosable: true,
          });
        } finally {
          setIsConfirmOpen(false);
        }
      },
    });
    setIsConfirmOpen(true);
  };

  return (
    <Box className="flex flex-row items-center space-x-3">
      <Text>Bulk actions</Text>
      <Button data-test="bulk-merge-button" color="black" onClick={handleBulkDowngrade}>
        Downgrade
      </Button>
      <ConfirmModal
        isOpen={isConfirmOpen && !!selectedAction.type}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={selectedAction.onConfirm}
        confirm={selectedAction.type}
        isConfirming={isConfirming}
        confirmColorScheme={selectedAction.type === actionsMap.Delete.type ? 'red' : 'blue'}
        cancel="Cancel"
        title={selectedAction.title}
      >
        {selectedAction.content}
      </ConfirmModal>
    </Box>
  );
};

export default BulkActions;

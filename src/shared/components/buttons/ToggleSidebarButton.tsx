import React, { ReactElement } from 'react';
import { Box } from '@chakra-ui/react';
import { LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { useToggleSidebar } from 'react-admin';

const ToggleSidebarButton = (): ReactElement => {
  const [isOpen, toggleSidebar] = useToggleSidebar();
  const SidebarIcon = isOpen ? LuPanelLeftClose : LuPanelLeftOpen;
  return (
    <Box onClick={toggleSidebar} cursor="pointer" width="fit-content">
      <SidebarIcon size="20px" />
    </Box>
  );
};

export default ToggleSidebarButton;

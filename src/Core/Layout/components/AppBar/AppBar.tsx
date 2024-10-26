import React, { ReactElement } from 'react';
import { Heading, HStack, Show } from '@chakra-ui/react';
import ProjectSelector from 'src/Core/Layout/components/AppBar/components/ProjectSelector';
import ToggleSidebarButton from 'src/shared/components/buttons/ToggleSidebarButton';

const AppBar = (): ReactElement => (
  <HStack width="full" justifyContent="space-between" p={4}>
    <Show below="md">
      <ToggleSidebarButton />
    </Show>
    <Heading fontFamily="Silka" fontSize="lg" flex={1} id="react-admin-title" />
    <ProjectSelector />
  </HStack>
);

export default AppBar;

import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Flex,
  HStack,
  Image,
  Text,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { capitalize } from 'lodash';
import React, { createElement, useMemo, useRef } from 'react';
import { MenuItemLink, MenuProps, usePermissions, useToggleSidebar } from 'react-admin';
import { withRouter } from 'react-router-dom';
import { getResourceRoutes } from 'src/App/IgboAPIAdmin';
import ShareFeedbackButton from 'src/App/Menu/components/ShareFeedbackButton';
import { ResourceGroup, ResourceGroupLabels, SidebarResource } from 'src/App/Resources';
import UserSection from 'src/Core/Layout/components/Sidebar/components/UserSection';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import useProject from 'src/hooks/useProject';
import ToggleSidebarButton from 'src/shared/components/buttons/ToggleSidebarButton';
import getAWSAsset from 'src/utils/getAWSAsset';

const SabbiImage = getAWSAsset('/images/igboAPIEditorPlatform/sabbi.svg');

const Menu = ({ onMenuClick }: MenuProps) => {
  const permissions = usePermissions();
  const project = useProject();
  const isIgboAPIProject = useIsIgboAPIProject();
  const ref = useRef<HTMLDivElement>(null);

  const [isOpen] = useToggleSidebar();
  const resourceRoutes = useMemo(
    () => getResourceRoutes({ project, permissions: permissions?.permissions || permissions, isIgboAPIProject }),
    [permissions, isIgboAPIProject],
  );

  const groupedResourceRoutes = Object.entries(
    resourceRoutes.reduce((finalGroupedRoutes, route) => {
      if (!finalGroupedRoutes[route.group]) {
        finalGroupedRoutes[route.group] = [];
      }
      finalGroupedRoutes[route.group].push(route);
      return finalGroupedRoutes;
    }, {} as { [key in ResourceGroup]: SidebarResource[] }),
  );

  return (
    <motion.div
      data-test="sidebar"
      initial={false}
      animate={{
        width: isOpen ? '' : '50px',
        minWidth: isOpen ? '280px' : '',
      }}
      style={{
        height: 'cal(100% - 67px - var(--chakra-sizes-2))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: isOpen ? '' : 'center',
        overflowY: 'auto',
        margin: 'var(--chakra-sizes-4) 0',
        minWidth: isOpen ? '280px' : '',
      }}
    >
      {!isOpen ? (
        <ToggleSidebarButton />
      ) : (
        <>
          <HStack width="full" justifyContent="space-between" pr={4} mb={2}>
            <Image src={SabbiImage} alt="logo" width="125px" height="40px" />
            <ToggleSidebarButton />
          </HStack>
          <Accordion
            defaultIndex={[0, 1, 2]}
            allowMultiple
            borderColor="transparent"
            height="full"
            overflowY="visible"
            pb={ref.current ? ref.current.getBoundingClientRect().height : 16}
          >
            {groupedResourceRoutes.map(([key, routes], index) => (
              <AccordionItem borderTopWidth={0} key={key}>
                <Box className="flex flex-row justify-between items-center" position={index ? '' : 'absolute'}>
                  <AccordionButton
                    width="full"
                    pointerEvents={index ? 'auto' : 'none'}
                    height={index ? '' : 0}
                    _hover={{ backgroundColor: 'white' }}
                    _active={{ backgroundColor: 'white' }}
                    _focus={{ backgroundColor: 'white' }}
                  >
                    <Text fontWeight="bold" width="full" textAlign="left" fontFamily="Silka">
                      {ResourceGroupLabels[key]}
                    </Text>
                    {index ? <AccordionIcon ml={2} mr={0} /> : null}
                  </AccordionButton>
                </Box>
                <AccordionPanel p={2}>
                  {routes.map(({ name, options = { label: '' }, icon, exact = false }) => (
                    <MenuItemLink
                      key={name}
                      to={`/${name}`}
                      primaryText={options.label || capitalize(name)}
                      leftIcon={createElement(icon)}
                      onClick={onMenuClick}
                      sidebarIsOpen={isOpen}
                      exact={exact}
                      style={{ margin: 0 }}
                    />
                  ))}
                </AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
          <Flex direction="column" gap="2" position="absolute" height="184px" bottom="0" width="full" justify="end">
            <ShareFeedbackButton />
            <UserSection ref={ref} />
          </Flex>
        </>
      )}
    </motion.div>
  );
};

export default withRouter(Menu);

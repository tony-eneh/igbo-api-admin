import { Tab, TabIndicator, TabList, TabPanel, TabPanels, Tabs } from '@chakra-ui/react';
import queryString from 'query-string';
import React, { ReactElement, useEffect, useState } from 'react';

const SettingTabs = ({
  tabLabels,
  tabPanels,
}: {
  tabLabels: string[];
  tabPanels: (ReactElement | null)[];
}): ReactElement => {
  const [defaultIndex, setDefaultIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const handleSelectTab = (tabLabel: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set('tab', tabLabel);
  };

  useEffect(() => {
    const { '/profile?tab': currentTabLabel } = queryString.parse(window.location.hash) || {};
    const currentIndex = tabLabels.findIndex((tabLabel) => tabLabel === currentTabLabel);
    setDefaultIndex(currentIndex === -1 ? 0 : currentIndex);
    setIsLoading(false);
  }, []);

  return !isLoading ? (
    <Tabs position="relative" variant="unstyled" width="full" defaultIndex={defaultIndex}>
      <TabList backgroundColor="gray.50" borderBottomWidth="1px" borderBottomColor="gray.200">
        {tabLabels.map((tabLabel) => (
          <Tab key={tabLabel} onClick={() => handleSelectTab(tabLabel)}>
            {tabLabel}
          </Tab>
        ))}
      </TabList>
      <TabIndicator mt="-1.5px" height="2px" bg="blue.500" borderRadius="1px" />
      <TabPanels backgroundColor="white">
        {tabPanels.map((tabPanel) => (
          <TabPanel>{tabPanel}</TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  ) : null;
};

export default SettingTabs;

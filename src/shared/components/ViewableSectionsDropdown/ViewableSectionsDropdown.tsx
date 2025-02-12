import {
  Button,
  chakra,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuItemOption,
  MenuList,
  MenuOptionGroup,
  useDisclosure,
  VStack,
} from '@chakra-ui/react';
import { truncate } from 'lodash';
import pluralize from 'pluralize';
import React, { ReactElement, useEffect, useState } from 'react';
import { ControllerRenderProps } from 'react-hook-form';
import { LuChevronDown, LuPlus } from 'react-icons/lu';
import useViewableSections from 'src/hooks/useViewableSections';
import CreateViewableSectionModal from 'src/shared/components/ViewableSectionsDropdown/CreateViewableSectionModal';
import InfoTooltipLabel from 'src/shared/primitives/InfoTooltipLabel';

const ViewableSectionsDropdown = ({
  disableAddViewableSection,
  isDisabled,
  onChange,
  defaultValue,
  ...rest
}: {
  disableAddViewableSection?: boolean;
  isDisabled?: boolean;
  onChange: (value: any) => void;
  defaultValue?: string[];
} & Partial<ControllerRenderProps>): ReactElement => {
  const [selectedViewableSectionIds, setSelectedViewableSectionIds] = useState(defaultValue || []);
  const { viewableSections } = useViewableSections();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleOnGroupSelect = (viewableSectionIds: string[]) => {
    setSelectedViewableSectionIds(viewableSectionIds);
    onChange(viewableSectionIds);
  };

  useEffect(() => {
    setSelectedViewableSectionIds(defaultValue || []);
  }, [defaultValue]);

  return (
    <>
      <input style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }} {...rest} />
      <CreateViewableSectionModal isOpen={isOpen} onClose={onClose} />
      <VStack alignItems="start">
        <InfoTooltipLabel
          label="Assigned groups"
          tooltipLabel="Keep your data organized by creating
           groups. Assign team members to specific groups so 
           they only see the data they need to work on."
        />
        <Menu closeOnSelect={false}>
          <MenuButton as={Button} rightIcon={<LuChevronDown />} isDisabled={isDisabled} width="210px" textAlign="left">
            {selectedViewableSectionIds.length ? (
              pluralize('selected group', selectedViewableSectionIds.length, true)
            ) : (
              <chakra.span color="gray.600" fontStyle="italic">
                No group selected
              </chakra.span>
            )}
          </MenuButton>
          <MenuList>
            <MenuOptionGroup
              title="Groups"
              onChange={handleOnGroupSelect}
              type="checkbox"
              value={selectedViewableSectionIds}
            >
              {viewableSections?.length
                ? viewableSections.map((viewableSection) => (
                    <MenuItemOption key={viewableSection.id.toString()} value={viewableSection.id.toString()}>
                      <VStack alignItems="start" width="full" gap={0}>
                        <chakra.span>{viewableSection.title}</chakra.span>
                        <chakra.span fontSize="sm" color="gray.400">
                          {truncate(viewableSection.description, { length: 24 })}
                        </chakra.span>
                      </VStack>
                    </MenuItemOption>
                  ))
                : null}
            </MenuOptionGroup>
            <MenuDivider />
            {!disableAddViewableSection ? (
              <MenuItem onClick={onOpen} fontWeight="medium">
                <LuPlus style={{ marginRight: 'var(--chakra-sizes-2)' }} /> Add new group
              </MenuItem>
            ) : null}
          </MenuList>
        </Menu>
      </VStack>
    </>
  );
};

export default ViewableSectionsDropdown;

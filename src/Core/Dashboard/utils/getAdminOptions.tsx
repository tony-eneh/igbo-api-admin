import React from 'react';
import { LuHardDriveUpload } from 'react-icons/lu';
import {
  DataEntryFlowGroup,
  DataEntryFlowOption,
} from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import Collection from 'src/shared/constants/Collection';

export const getAdminOptions = (): DataEntryFlowOption[] => [
  {
    key: Collection.DATA_DUMP,
    icon: (props) => <LuHardDriveUpload {...props} />,
    title: 'Import Data',
    subtitle: 'Get your project started by importing your initial data',
    hash: `#/dataDump`,
    buttonLabel: 'Import data',
    group: DataEntryFlowGroup.GET_STARTED,
  },
];

import React from 'react';
import { LuUser } from 'react-icons/lu';
import {
  DataEntryFlowGroup,
  DataEntryFlowOptionGroup,
} from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import Collection from 'src/shared/constants/Collection';

export const getUserOptions = ({ showSelfIdentify }: { showSelfIdentify: boolean }): DataEntryFlowOptionGroup[] =>
  showSelfIdentify
    ? [
        {
          title: 'Get started',
          description: 'Complete these tasks before contributing',
          options: [
            {
              key: Collection.USERS,
              icon: (props) => <LuUser {...props} />,
              title: 'Self identify',
              subtitle: 'Enter your self-identifying information',
              hash: '#/profile?tab=Account',
              buttonLabel: 'Go to profile',
              group: DataEntryFlowGroup.GET_STARTED,
            },
          ],
        },
      ]
    : [];

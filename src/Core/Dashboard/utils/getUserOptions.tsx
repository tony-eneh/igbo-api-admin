import { compact } from 'lodash';
import React from 'react';
import { LuUser } from 'react-icons/lu';
import {
  DataEntryFlowGroup,
  DataEntryFlowOption,
} from 'src/Core/Dashboard/components/utils/DataEntryFlowOptionInterface';
import Collection from 'src/shared/constants/Collection';
import IgboSoundboxViews from 'src/shared/constants/IgboSoundboxViews';

export const getUserOptions = ({
  showSelfIdentify,
}: {
  showSelfIdentify: boolean;
}): (DataEntryFlowOption & { state?: IgboSoundboxViews })[] =>
  compact([
    showSelfIdentify
      ? {
          key: Collection.USERS,
          icon: (props) => <LuUser {...props} />,
          title: 'Self identify',
          subtitle: 'Enter your self-identifying information',
          hash: '#/profile?tab=Account',
          buttonLabel: 'Go to profile',
          group: DataEntryFlowGroup.GET_STARTED,
        }
      : null,
  ]);

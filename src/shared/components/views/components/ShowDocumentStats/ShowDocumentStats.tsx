import { HStack, Tag, Text, TextProps, Tooltip, VStack } from '@chakra-ui/react';
import { compact, map } from 'lodash';
import React, { ReactElement } from 'react';
import {
  LuCalendarClock,
  LuCheck,
  LuFile,
  LuFileArchive,
  LuFileClock,
  LuMerge,
  LuShovel,
  LuTags,
  LuUser,
  LuX,
} from 'react-icons/lu';
import OriginField from 'src/shared/components/OriginField';
import { renderUserDisplayName } from 'src/shared/components/views/components/utils';
import { determineDate } from 'src/shared/components/views/shows/utils';
import DocumentStatsInterface from './ShowDocumentStatsInterface';

interface DocumentStatus {
  label: string;
  icon: ReactElement;
  value: string | ReactElement[];
  href?: string;
  options: TextProps;
}

const renderUserDisplayNameList = (users: { displayName: string; email: string; photoURL: string }[] = []) =>
  map(compact(users), renderUserDisplayName);

const ShowDocumentStats = ({ record, showFull }: DocumentStatsInterface): ReactElement => {
  if (!record) return null;

  const { id, originalId, author, approvals, denials, merged, origin, viewableSections, createdAt, updatedAt } = record;

  const documentStatuses: DocumentStatus[] = compact([
    {
      label: 'Document Id',
      icon: <LuFile />,
      value: <code>{id}</code>,
      options: {},
    },
    showFull && {
      label: 'Parent document Id',
      icon: <LuFileArchive />,
      value: originalId ? <code>{originalId}</code> : 'No parent document Id',
      options: {
        color: originalId ? 'gray.400' : '',
      },
    },
    {
      label: 'Author',
      icon: <LuUser />,
      value: renderUserDisplayName(author),
      href: `mailto:${author?.email || ''}`,
      options: {
        color: !Boolean(author?.displayName) ? 'gray.400' : '',
      },
    },
    {
      label: 'Created on',
      icon: <LuCalendarClock />,
      value: determineDate(createdAt),
      options: {},
    },
    {
      label: 'Updated on',
      icon: <LuFileClock />,
      value: determineDate(updatedAt),
      options: {},
    },
    showFull && {
      label: 'Approvals',
      icon: <LuCheck />,
      value: approvals?.length ? renderUserDisplayNameList(approvals) : 'No approvals',
      options: {
        color: Boolean(approvals?.length) ? 'gray.400' : '',
      },
    },
    showFull && {
      label: 'Denials',
      icon: <LuX />,
      value: denials?.length ? renderUserDisplayNameList(denials) : 'No denials',
      options: {
        color: Boolean(denials?.length) ? 'gray.400' : '',
      },
    },
    showFull && {
      label: 'Status',
      icon: <LuMerge />,
      value: merged ? 'Finalized' : 'Not finalized',
      options: {
        color: merged ? 'green.400' : 'red.400',
      },
    },
    showFull && origin
      ? {
          label: 'Origin',
          icon: <LuShovel />,
          value: <OriginField record={record} source="origin" />,
          options: {},
        }
      : null,
    showFull && viewableSections
      ? {
          label: 'Assigned groups',
          icon: <LuTags />,
          value: viewableSections?.length
            ? viewableSections.map((viewableSection) => (
                <Tooltip key={viewableSection.title} label={viewableSection.description}>
                  <Tag>{viewableSection.title}</Tag>
                </Tooltip>
              ))
            : 'No assigned groups',
          options: {
            color: Boolean(viewableSections?.length) ? 'gray.400' : '',
          },
        }
      : null,
  ]);

  return (
    <VStack alignItems="start" width="full" mb={10} gap={2} px={1}>
      {documentStatuses.map(({ label, value, icon, options }) => (
        <HStack key={label} width="full">
          <HStack flex={3}>
            {icon}
            <Text>{label}</Text>
          </HStack>
          <Text flex={7} {...options}>
            {value}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
};

export default ShowDocumentStats;

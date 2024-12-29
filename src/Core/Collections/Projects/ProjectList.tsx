import { Badge, HStack, Tag, Tooltip } from '@chakra-ui/react';
import { compact } from 'lodash';
import React from 'react';
import { Datagrid, FunctionField, List, ListProps, Responsive, TextField } from 'react-admin';
import EntityStatusBadge from 'src/backend/shared/constants/EntityStatusBadge';
import ProjectLabels from 'src/backend/shared/constants/ProjectLabels';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import { ListActions, Pagination, Select } from 'src/shared/components';
import UserAvatar from 'src/shared/components/views/components/ShowDocumentStats/component/UserAvatar';
import Collection from 'src/shared/constants/Collection';
import Empty from '../../Empty';

const ProjectList = (props: ListProps): React.ReactElement => {
  const { permissions } = props;
  return (
    <List
      {...props}
      actions={<ListActions />}
      bulkActionButtons={false}
      pagination={<Pagination />}
      empty={<Empty />}
      sort={{ field: 'approvals', order: 'DESC' }}
    >
      <Responsive
        small={
          <Datagrid>
            <Select collection={Collection.PROJECTS} permissions={permissions} />
            <TextField label="Title" source="title" />
            <FunctionField
              label="Status"
              source="status"
              render={(record, source) => (
                <Badge colorScheme={EntityStatusBadge[record[source]]?.colorScheme || ''}>{record[source]}</Badge>
              )}
            />
            {/* <ArrayPreview label="Types" source="types" /> */}
          </Datagrid>
        }
        medium={
          <Datagrid>
            <Select collection={Collection.PROJECTS} permissions={permissions} />
            <TextField label="Title" source="title" />
            <FunctionField
              label="Status"
              source="status"
              render={(record, source) => (
                <Badge colorScheme={EntityStatusBadge[record[source]]?.colorScheme || ''}>{record[source]}</Badge>
              )}
            />
            <TextField label="Description" source="description" />
            <FunctionField
              label="Owner"
              source="ownerFirebaseId"
              render={(record, source) => <UserAvatar uid={record[source]} />}
            />
            <TextField label="Project Id" source="id" />
            <FunctionField
              label="Project types"
              source="types"
              render={(record, source) => (
                <HStack gap={2} flexWrap="wrap">
                  {compact(
                    (record[source] || []).map((type: ProjectType) =>
                      ProjectLabels[type] ? (
                        <Tooltip label={ProjectLabels[type]?.description || ''}>
                          <Tag
                            cursor="default"
                            pointerEvents="none"
                            width="fit-content"
                            style={{ textWrap: 'nowrap' }}
                            backgroundColor={ProjectLabels[type].color}
                          >
                            {ProjectLabels[type].label}
                          </Tag>
                        </Tooltip>
                      ) : null,
                    ),
                  )}
                </HStack>
              )}
            />
          </Datagrid>
        }
      />
    </List>
  );
};

export default ProjectList;

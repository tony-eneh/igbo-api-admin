import React, { ReactElement } from 'react';
import { Datagrid, List, ListProps, Responsive, TextField } from 'react-admin';
import useIsIgboAPIProject from 'src/hooks/useIsIgboAPIProject';
import {
  ArrayPreview,
  CompleteExamplePreview,
  ListActions,
  Pagination,
  Select,
  StyleField,
} from 'src/shared/components';
import BulkActions from 'src/shared/components/BulkActions';
import Collection from 'src/shared/constants/Collection';
import { hasAdminOrMergerPermissions } from 'src/shared/utils/permissions';
import Empty from '../../Empty';

const ExampleList = (props: ListProps): ReactElement => {
  const { permissions } = props;
  const isIgboAPIProject = useIsIgboAPIProject();
  return (
    <List
      {...props}
      actions={<ListActions />}
      bulkActionButtons={hasAdminOrMergerPermissions(permissions, <BulkActions />)}
      pagination={<Pagination />}
      empty={<Empty showCreate={false} />}
    >
      <Responsive
        small={
          <Datagrid>
            <Select collection={Collection.EXAMPLES} permissions={permissions} />
            {isIgboAPIProject ? <CompleteExamplePreview label="Sentence Status" /> : null}
            <TextField label="Source" source="source.text" />
            <TextField label="Destination" source="translations.0.text" />
          </Datagrid>
        }
        medium={
          <Datagrid>
            <Select collection={Collection.EXAMPLES} permissions={permissions} />
            {isIgboAPIProject ? <CompleteExamplePreview label="Sentence Status" /> : null}
            {isIgboAPIProject ? <StyleField label="Style" source="style" /> : null}
            <TextField label="Source" source="source.text" />
            <TextField label="Destination" source="translations.0.text" />
            {isIgboAPIProject ? <ArrayPreview label="Associated Words" source="associatedWords" /> : null}
          </Datagrid>
        }
      />
    </List>
  );
};

export default ExampleList;

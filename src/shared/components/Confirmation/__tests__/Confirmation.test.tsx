import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { noop } from 'lodash';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import UserRoles from 'src/backend/shared/constants/UserRoles';
import Confirmation from 'src/shared/components/Confirmation/Confirmation';
import actionsMap from 'src/shared/constants/actionsMap';
import Collection from 'src/shared/constants/Collection';
import Views from 'src/shared/constants/Views';

describe('Confirmation', () => {
  it('renders the confirmation modal', async () => {
    const onConfirmSpy = jest.fn();
    const { findByText } = render(
      <TestContext>
        <Confirmation
          collection={Collection.USERS}
          resource={Collection.USERS}
          record={{ id: '' }}
          action={actionsMap.Convert}
          selectionValue={UserRoles.ADMIN}
          onClose={noop}
          onConfirm={onConfirmSpy}
          view={Views.LIST}
          setIsLoading={noop}
          isOpen
        />
      </TestContext>,
    );

    await findByText('Change User Roles');
    await findByText("Are you sure you want to change this user's role?");
    await findByText('Cancel');
    userEvent.click(await findByText('Convert'));
    expect(onConfirmSpy).toHaveBeenCalled();
  });
});

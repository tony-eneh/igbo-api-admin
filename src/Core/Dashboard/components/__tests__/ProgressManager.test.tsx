import { render } from '@testing-library/react';
import React from 'react';
import ProgressManager from 'src/Core/Dashboard/components/ProgressManager';
import TestContext from 'src/__tests__/components/TestContext';
import UserRoles from 'src/backend/shared/constants/UserRoles';

describe('ProgressManager', () => {
  it('renders all available tasks as contributor', async () => {
    const { findByText } = render(
      <TestContext>
        <ProgressManager permissions={{ permissions: { role: UserRoles.CROWDSOURCER } }} />
      </TestContext>,
    );

    await findByText('Contributor');
    await findByText('User Guide');
    await findByText('Self identify');
  });

  it('renders all available tasks as admin', async () => {
    const { findByText, queryByText } = render(
      <TestContext>
        <ProgressManager permissions={{ permissions: { role: UserRoles.ADMIN } }} />
      </TestContext>,
    );

    await findByText('Admin');
    expect(queryByText('User Guide')).toBeNull();
    await findByText('Import Data');
  });
});

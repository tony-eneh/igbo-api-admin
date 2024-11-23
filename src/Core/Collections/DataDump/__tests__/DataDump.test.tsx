import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import DataDump from '../DataDump';

// TODO: fix react-markdown: https://stackoverflow.com/questions/72382316/jest-encountered-an-unexpected-token-react-markdown
describe('Data Dump', () => {
  it('render data dump', async () => {
    const { findByText } = render(
      <TestContext>
        <DataDump />
      </TestContext>,
    );
    userEvent.click(await findByText('Import Data'));
    await findByText('Choose from the following data source to import your project data.');
    await findByText('Data sources');
    await findByText('Plain text');
    await findByText('JSON');
    await findByText('CSV');
  });
});

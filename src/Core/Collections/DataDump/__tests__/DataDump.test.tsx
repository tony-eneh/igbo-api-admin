import { fireEvent, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import DataDump from '../DataDump';

// TODO: fix react-markdown: https://stackoverflow.com/questions/72382316/jest-encountered-an-unexpected-token-react-markdown
describe('Data Dump', () => {
  it('render Data Dump', async () => {
    const { findByTestId, findByText, queryByText } = render(
      <TestContext>
        <DataDump />
      </TestContext>,
    );

    await findByText('Bulk Upload Sentences');
    await findByText(
      // eslint-disable-next-line max-len
      'Upload a new-line separated text file or copy and paste your text. Each line will be uploaded as a unique sentence.',
    );
    await findByText('Language');
    await findByText('Assigned groups');

    const filePicker = await findByTestId('file-picker-input');
    const file = new File(['(⌐□_□)'], 'testing.txt', { type: 'text/plain' });
    fireEvent.change(filePicker, { target: { files: [file] } });

    await new Promise((resolve) => setTimeout(resolve, 500));

    await waitFor(() => queryByText('Total sentences to be uploaded: 1'));

    await waitFor(async () => userEvent.click(await findByText("Select the sentences' language")));
    await findByText('English');

    await findByText('No group selected');
  });
});

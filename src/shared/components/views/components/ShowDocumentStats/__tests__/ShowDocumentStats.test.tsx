import { render } from '@testing-library/react';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import ShowDocumentStats from 'src/shared/components/views/components/ShowDocumentStats/ShowDocumentStats';

describe('ShowDocumentStats', () => {
  it('renders document stats', async () => {
    const { findByText } = render(
      <TestContext>
        <ShowDocumentStats
          record={{ id: 'doc-id', originalId: 'original-id', origin: SuggestionSourceEnum.IGBO_SPEECH }}
          showFull
        />
      </TestContext>,
    );
    await findByText('Document Id');
    await findByText('doc-id');
    await findByText('Parent document Id');
    await findByText('original-id');
    await findByText('Author');
    await findByText('Created on');
    await findByText('Updated on');
    await findByText('Approvals');
    await findByText('Denials');
    await findByText('Status');
    await findByText('Origin');
  });
});

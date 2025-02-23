import { configure, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import Collection from 'src/shared/constants/Collection';
import ListActions from '../ListActions';

configure({ testIdAttribute: 'data-test' });

describe('Render List Actions', () => {
  beforeEach(() => {
    document.getElementsByTagName('html')[0].innerHTML = '';
  });
  it('render the list actions menu for words', async () => {
    const { queryByText, findByText, findByPlaceholderText } = render(
      <TestContext isListView>
        <ListActions resource={Collection.WORDS} />
      </TestContext>,
    );

    userEvent.click(await findByText('Filter'));
    await findByText('Filters for: Words');
    await findByText('Filters');

    userEvent.click(await findByText('Word'));
    await findByPlaceholderText('Headword');

    userEvent.click(await findByText('Definitions'));
    await findByText('English Definitions');
    await findByText('Igbo Definitions');

    userEvent.click(await findByText('State'));
    await findByText('Finalized');
    await findByText('Igbo Definitions');

    userEvent.click(await findByText('Apply filters'));
    expect(queryByText('Filters for: Word drafts')).toBeNull();
  });

  it('render the list actions menu for word suggestions', async () => {
    const { findByPlaceholderText, findByText } = render(
      <TestContext>
        <ListActions resource={Collection.WORD_SUGGESTIONS} />
      </TestContext>,
    );

    userEvent.click(await findByText('Filter'));
    await findByText('Filters for: Word drafts');
    await findByText('Filters');

    userEvent.click(await findByText('Word'));
    await findByPlaceholderText('Headword');

    userEvent.click(await findByText('Definitions'));
    await findByText('English Definitions');
    await findByText('Igbo Definitions');

    userEvent.click(await findByText('State'));
    await findByText('Finalized');
    await findByText('Igbo Definitions');
  });

  it('render the list actions menu for examples', async () => {
    const { findByPlaceholderText, findByText } = render(
      <TestContext>
        <ListActions resource={Collection.EXAMPLES} />
      </TestContext>,
    );

    userEvent.click(await findByText('Filter'));
    await findByText('Filters for: Sentences');
    await findByText('Filters');

    userEvent.click(await findByText('Source'));
    await findByPlaceholderText('Source text');
    await findByText('Languages');
    await findByText('Speakers');

    userEvent.click(await findByText('Destination'));
    await findByText('Languages');
    await findByText('Speakers');

    userEvent.click(await findByText('Apply filters'));
  });

  it('render the list actions menu for example suggestions', async () => {
    const { findByPlaceholderText, findByText } = render(
      <TestContext>
        <ListActions resource={Collection.EXAMPLE_SUGGESTIONS} />
      </TestContext>,
    );
    userEvent.click(await findByText('Filter'));
    await findByText('Filters for: Sentence drafts');
    await findByText('Filters');

    userEvent.click(await findByText('Source'));
    await findByPlaceholderText('Source text');
    await findByText('Languages');
    await findByText('Speakers');

    userEvent.click(await findByText('Destination'));
    await findByText('Languages');
    await findByText('Speakers');

    userEvent.click(await findByText('Apply filters'));
  });
});

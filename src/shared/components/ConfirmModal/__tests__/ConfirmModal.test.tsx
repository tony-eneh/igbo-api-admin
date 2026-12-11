import { fireEvent, render } from '@testing-library/react';
import { noop } from 'lodash';
import React from 'react';
import TestContext from 'src/__tests__/components/TestContext';
import ConfirmModal from 'src/shared/components/ConfirmModal';

const renderConfirmModal = (props = {}) => {
  const onConfirm = jest.fn();
  const utils = render(
    <TestContext>
      <ConfirmModal
        isOpen
        title="Directly Notify Editors About Changes"
        confirm="Notify"
        cancel="Cancel"
        onConfirm={onConfirm}
        onClose={noop}
        {...props}
      >
        <textarea data-test="notify-input" />
      </ConfirmModal>
    </TestContext>,
  );
  return { ...utils, onConfirm };
};

describe('ConfirmModal', () => {
  it('confirms with Cmd+Enter', async () => {
    const { findByTestId, onConfirm } = renderConfirmModal();
    fireEvent.keyDown(await findByTestId('notify-input'), { key: 'Enter', metaKey: true });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('confirms with Ctrl+Enter', async () => {
    const { findByTestId, onConfirm } = renderConfirmModal();
    fireEvent.keyDown(await findByTestId('notify-input'), { key: 'Enter', ctrlKey: true });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('does not confirm with a plain Enter', async () => {
    const { findByTestId, onConfirm } = renderConfirmModal();
    fireEvent.keyDown(await findByTestId('notify-input'), { key: 'Enter' });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('does not confirm with Cmd+Enter while disabled', async () => {
    const { findByTestId, onConfirm } = renderConfirmModal({ isDisabled: true });
    fireEvent.keyDown(await findByTestId('notify-input'), { key: 'Enter', metaKey: true });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('does not confirm with Cmd+Enter while confirming', async () => {
    const { findByTestId, onConfirm } = renderConfirmModal({ isConfirming: true });
    fireEvent.keyDown(await findByTestId('notify-input'), { key: 'Enter', metaKey: true });
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

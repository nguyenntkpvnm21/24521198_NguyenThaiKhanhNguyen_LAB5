import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ConsentDialog from './ConsentDialog.jsx';

beforeAll(() => {
  // jsdom has no showModal or close, so emulate them with the open attribute.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

const renderDialog = (request, onAnswer = vi.fn()) => ({
  onAnswer,
  ...render(<ConsentDialog request={request} onAnswer={onAnswer} />),
});

describe('ConsentDialog', () => {
  it('stays closed and empty without a request', () => {
    const { container } = renderDialog(null);
    const dialog = container.querySelector('dialog');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(dialog.textContent).toBe('');
  });

  it('opens as a modal and shows the exact message', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    const { container, getByText } = renderDialog({ text: 'Please review clip 3' });
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(container.querySelector('dialog').hasAttribute('open')).toBe(true);
    expect(getByText('Please review clip 3')).toBeTruthy();
  });

  it('is labelled by its heading', () => {
    const { container } = renderDialog({ text: 'hello' });
    const dialog = container.querySelector('dialog');
    const heading = container.querySelector('h2');
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
  });

  it('answers true from the confirm button', () => {
    const { getByText, onAnswer } = renderDialog({ text: 'hello' });
    fireEvent.click(getByText('Post message'));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(true);
  });

  it('answers false from the cancel button', () => {
    const { getByText, onAnswer } = renderDialog({ text: 'hello' });
    fireEvent.click(getByText('Cancel'));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(false);
  });

  it('treats the Escape cancel event as a refusal', () => {
    const { container, onAnswer } = renderDialog({ text: 'hello' });
    const event = new Event('cancel', { cancelable: true });
    fireEvent(container.querySelector('dialog'), event);
    expect(event.defaultPrevented).toBe(true);
    expect(onAnswer).toHaveBeenCalledWith(false);
  });

  it('puts Cancel before the confirm button so it gets default focus', () => {
    const { container } = renderDialog({ text: 'hello' });
    const labels = [...container.querySelectorAll('button')].map((button) => button.textContent);
    expect(labels).toEqual(['Cancel', 'Post message']);
  });

  it('shows the exact support destination ID/name and simulation label', () => {
    const view = renderDialog({ kind: 'message', text: 'sample message', roomId: 'hen-ho-nhung-khong-yeu', roomName: 'Hen Ho Nhung Khong Yeu' });
    expect(view.getByText('hen-ho-nhung-khong-yeu')).toBeTruthy();
    expect(view.getByText('Hen Ho Nhung Khong Yeu')).toBeTruthy();
    expect(view.getByText('SIMULATED DATA - coursework only')).toBeTruthy();
  });
});

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import useAuth from '../hooks/useAuth.js';
import useRealtimeRoom from '../hooks/useRealtimeRoom.js';
import { fetchMessages, postMessage } from '../lib/chatApi.js';
import ChatRoom from './ChatRoom.jsx';

vi.mock('../hooks/useAuth.js', () => ({ default: vi.fn() }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ default: vi.fn() }));
vi.mock('../lib/chatApi.js', () => ({ fetchMessages: vi.fn(), postMessage: vi.fn() }));

const history = [
  { _id: 'm1', senderName: 'Ann', text: 'first', createdAt: '2026-01-01T00:00:00.000Z' },
  { _id: 'm2', senderName: 'Bob', text: 'second', createdAt: '2026-01-01T00:01:00.000Z' },
];
const signedOut = {
  user: null,
  ready: true,
  signIn: vi.fn(async () => {}),
  signOut: vi.fn(async () => {}),
};
const signedIn = () => ({
  user: { displayName: 'Ann', getIdToken: vi.fn(async () => 'tok') },
  ready: true,
  signIn: vi.fn(async () => {}),
  signOut: vi.fn(async () => {}),
});

async function renderChat() {
  render(
    <AppProvider>
      <ChatRoom />
    </AppProvider>,
  );
  await screen.findByText('first');
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchMessages.mockResolvedValue(history);
  postMessage.mockResolvedValue({ _id: 'm3' });
  useAuth.mockReturnValue(signedOut);
});

describe('ChatRoom', () => {
  it('loads the history and lists the messages', async () => {
    await renderChat();
    expect(screen.getByText('second')).toBeTruthy();
    expect(fetchMessages).toHaveBeenCalledWith('evidence-discussion', expect.any(AbortSignal));
  });

  it('listens to the active room in real time', async () => {
    await renderChat();
    expect(useRealtimeRoom).toHaveBeenCalledWith('evidence-discussion');
  });

  it('announces new messages politely to screen readers', async () => {
    await renderChat();
    const list = screen.getByRole('list', { name: 'Chat messages' });
    expect(list.getAttribute('aria-live')).toBe('polite');
  });

  it('asks signed-out visitors to sign in and disables the input', async () => {
    await renderChat();
    expect(screen.getByLabelText('Message').disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));
    expect(signedOut.signIn).toHaveBeenCalled();
  });

  it('posts the draft with the ID token and clears the input', async () => {
    useAuth.mockReturnValue(signedIn());
    await renderChat();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() =>
      expect(postMessage).toHaveBeenCalledWith('evidence-discussion', 'hello', 'tok', expect.any(AbortSignal)),
    );
    await waitFor(() => expect(screen.getByLabelText('Message').value).toBe(''));
  });

  it('shows a send error in an alert', async () => {
    useAuth.mockReturnValue(signedIn());
    postMessage.mockRejectedValue(new Error('Text must be 1-500 characters'));
    await renderChat();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Text must be 1-500 characters');
  });

  it('shows a history load error in an alert', async () => {
    fetchMessages.mockRejectedValue(new Error('Internal server error'));
    render(
      <AppProvider>
        <ChatRoom />
      </AppProvider>,
    );
    expect((await screen.findByRole('alert')).textContent).toBe('Internal server error');
  });
});

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import ChatRoom from './ChatRoom.jsx';

const { auth, fetchMessages, postMessage, pushers } = vi.hoisted(() => ({
  auth: { user: null, ready: true, generation: 1 },
  fetchMessages: vi.fn(), postMessage: vi.fn(), pushers: [],
}));
vi.mock('../hooks/useAuth.js', () => ({ default: () => auth }));
vi.mock('../lib/chatApi.js', () => ({ fetchMessages, postMessage }));
vi.mock('pusher-js', () => ({ default: class {
  constructor() {
    this.channel = { bind: vi.fn((_name, callback) => { this.receive = callback; }), unbind_all: vi.fn() };
    this.subscribe = vi.fn(() => this.channel);
    this.unsubscribe = vi.fn(); this.disconnect = vi.fn(); pushers.push(this);
  }
} }));
const A = 'evidence-discussion';
const B = 'hen-ho-nhung-khong-yeu';
const message = (id, roomId) => ({ _id: id, text: id, roomId, senderName: 'Sample member', createdAt: '2026-01-01T00:00:00.000Z' });
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
const mount = () => render(<AppProvider><ChatRoom /></AppProvider>);
const switchTo = (room) => fireEvent.click(screen.getByRole('button', { name: room === A ? 'Community Appeal Hub' : 'Hen Ho Nhung Khong Yeu' }));
const send = (text) => {
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};
beforeEach(() => {
  pushers.length = 0;
  fetchMessages.mockReset().mockImplementation(async room => [message(`history-${room}`, room)]);
  postMessage.mockReset().mockResolvedValue({ _id: 'posted' });
  auth.user = { uid: 'sample-user', getIdToken: vi.fn(async () => 'token') };
  auth.ready = true; auth.generation = 1;
});

describe('two-room chat boundary', () => {
  it('uses the two contracted IDs/names, labels simulation and immediately removes A history on B selection', async () => {
    const historyB = deferred();
    fetchMessages.mockImplementation(room => room === B ? historyB.promise : Promise.resolve([message('A history', A)]));
    mount();
    await screen.findByText('A history');
    expect(screen.getByText('SIMULATED DATA - coursework only')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Community Appeal Hub' }).getAttribute('aria-pressed')).toBe('true');
    switchTo(B);
    expect(screen.queryByText('A history')).toBeNull();
    expect(screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' }).getAttribute('aria-pressed')).toBe('true');
    expect(fetchMessages).toHaveBeenLastCalledWith(B, expect.any(AbortSignal));
    expect(pushers.at(-1).subscribe).toHaveBeenCalledWith(`room-${B}`);
    await act(async () => historyB.resolve([message('B history', B)]));
    expect(screen.getByText('B history')).toBeTruthy();
  });

  it('aborts old history and ignores old/mismatched events while merging B history/live without duplicates', async () => {
    const historyA = deferred(), historyB = deferred();
    fetchMessages.mockImplementation(room => room === A ? historyA.promise : historyB.promise);
    mount();
    const oldSignal = fetchMessages.mock.calls[0][1];
    const oldConnection = pushers[0];
    switchTo(B);
    expect(oldSignal.aborted).toBe(true);
    expect(oldConnection.channel.unbind_all).toHaveBeenCalled();
    expect(oldConnection.unsubscribe).toHaveBeenCalledWith(`room-${A}`);
    expect(oldConnection.disconnect).toHaveBeenCalled();
    act(() => {
      oldConnection.receive(message('late A event', A));
      pushers.at(-1).receive(message('wrong room on B channel', A));
      pushers.at(-1).receive(message('B live', B));
    });
    await act(async () => {
      historyA.resolve([message('late A history', A)]);
      historyB.resolve([message('B history', B), message('B live', B)]);
    });
    expect(screen.queryByText('late A event')).toBeNull();
    expect(screen.queryByText('late A history')).toBeNull();
    expect(screen.queryByText('wrong room on B channel')).toBeNull();
    expect(screen.getByText('B history')).toBeTruthy();
    expect(screen.getAllByText('B live')).toHaveLength(1);
  });

  it('does not revive the first A history after A -> B -> A or display an old B error', async () => {
    const oldA = deferred(), oldB = deferred(), newA = deferred();
    fetchMessages.mockReset().mockReturnValueOnce(oldA.promise).mockReturnValueOnce(oldB.promise).mockReturnValueOnce(newA.promise);
    mount(); switchTo(B); switchTo(A);
    await act(async () => { oldA.resolve([message('obsolete A', A)]); oldB.reject(new Error('obsolete B error')); });
    expect(screen.queryByText('obsolete A')).toBeNull();
    expect(screen.queryByText('obsolete B error')).toBeNull();
    await act(async () => newA.resolve([message('current A', A)]));
    expect(screen.getByText('current A')).toBeTruthy();
  });

  it('does not merge mismatched history into B', async () => {
    fetchMessages.mockImplementation(async room => room === B ? [message('foreign history', A)] : []);
    mount(); switchTo(B);
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(screen.queryByText('foreign history')).toBeNull();
  });

  it('cancels a send waiting for A token, then posts B text only to B', async () => {
    const tokenA = deferred();
    auth.user.getIdToken.mockReturnValueOnce(tokenA.promise);
    mount(); await screen.findByText(`history-${A}`);
    send('A draft'); switchTo(B);
    expect(screen.getByLabelText('Message').value).toBe('');
    await act(async () => tokenA.resolve('old-token'));
    expect(postMessage).not.toHaveBeenCalled();
    send('B draft');
    await waitFor(() => expect(postMessage).toHaveBeenCalledWith(B, 'B draft', 'token', expect.any(AbortSignal)));
  });

  it('aborts an in-flight A post and ignores its late completion without clearing B draft', async () => {
    const posted = deferred();
    postMessage.mockReturnValueOnce(posted.promise);
    mount(); await screen.findByText(`history-${A}`);
    send('A text'); await waitFor(() => expect(postMessage).toHaveBeenCalled());
    expect(postMessage.mock.calls[0][0]).toBe(A);
    const signal = postMessage.mock.calls[0][3];
    switchTo(B);
    expect(signal?.aborted).toBe(true);
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'keep B draft' } });
    await act(async () => posted.resolve({ _id: 'late-post' }));
    expect(screen.getByLabelText('Message').value).toBe('keep B draft');
  });
});

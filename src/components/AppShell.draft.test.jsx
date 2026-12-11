import { act, fireEvent, render, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import AppShell from './AppShell.jsx';

const { auth, token, post } = vi.hoisted(() => ({
  auth: { user: null, ready: true, generation: 1 }, token: vi.fn(async () => 'token'), post: vi.fn(async () => ({})),
}));
vi.mock('../hooks/useAuth.js', () => ({ default: () => auth }));
vi.mock('../lib/chatApi.js', () => ({ postMessage: post }));
// Keep background list/chat reads out of invocation-effect assertions.
vi.mock('./EvidenceDashboard.jsx', () => ({ default: () => null }));
vi.mock('./ReelsSection.jsx', () => ({ default: () => null }));
vi.mock('./ChatRoom.jsx', () => ({ default: () => null }));

const reelId = 'abcdef0123456789abcdef01';
const label = 'SIMULATED DATA - coursework only';
const input = () => ({ reelId: reelId.toUpperCase(), title: '  Review request  ', body: '  first\n<img src=x onerror=alert(1)>  ' });
const draft = { reelId, title: 'Review request', body: 'first\n<img src=x onerror=alert(1)>', simulated: true, simulationLabel: label };
const oldDraft = { ...draft, title: 'Previous draft', ownerUid: 'A' };
const telemetry = { status: 'ok', data: {
  reelId, simulated: true, simulationLabel: label, fps: 60, verticalRecoilDeg: 1, syncOffsetMs: 0,
  fpsStatus: 'NOMINAL', sampleCount: 0, stability: { available: false, reason: 'INSUFFICIENT_SAMPLES' },
} };
const response = (body = telemetry, status = 200) => ({ status, json: vi.fn(async () => body) });
const deferred = () => {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};

function Probe() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  return <aside>
    <output aria-label="state">{JSON.stringify(state)}</output>
    <button type="button" onClick={() => {
      dispatch({ type: 'ADD_MESSAGE', payload: { _id: 'm1', text: 'chat is data' }, meta: { roomId: state.activeRoom, roomGeneration: state.roomGeneration } });
      dispatch({ type: 'SET_FILTER_STAGE', payload: 'final' });
      dispatch({ type: 'SET_PAGE', payload: 2 });
    }}>change state</button>
    <button type="button" onClick={() => dispatch({ type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' })}>change room</button>
  </aside>;
}

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function close() { this.removeAttribute('open'); };
});

describe('draftCommunityAppeal from WebMCP to the page', () => {
  let register;
  let view;
  const tree = (appealDraft = null) => <AppProvider initialOverrides={{ appealDraft }}><AppShell /><Probe /></AppProvider>;
  const mount = (appealDraft = null) => { view = render(tree(appealDraft)); return view; };
  const tool = (name = 'draftCommunityAppeal') => {
    const found = register.mock.calls.find(([item]) => item.name === name)?.[0];
    expect(found, `registered ${name}`).toBeDefined();
    return found;
  };
  const start = (payload = input(), options) => {
    let pending;
    act(() => { pending = tool().execute(payload, options); });
    return pending;
  };
  const confirm = () => fireEvent.click(view.getByRole('button', { name: 'Confirm' }));
  const state = () => JSON.parse(view.getByLabelText('state').textContent);
  const settle = async (pending) => { let result; await act(async () => { result = await pending; }); return result; };
  const changeAuth = (changes) => {
    Object.assign(auth, changes);
    view.rerender(tree());
  };

  beforeEach(() => {
    delete auth.getSessionSnapshot;
    register = vi.fn(async () => {});
    document.modelContext = { registerTool: register };
    auth.user = { uid: 'A', getIdToken: token };
    auth.ready = true;
    auth.generation = 1;
    token.mockReset().mockResolvedValue('token');
    post.mockClear();
    vi.stubGlobal('fetch', vi.fn(async () => response()));
  });
  afterEach(() => { delete document.modelContext; });

  it('registers exactly five tools and keeps them stable across state/auth updates', () => {
    mount();
    expect(register.mock.calls.map(([item]) => item.name)).toEqual([
      'searchEvidenceClips', 'sendSupportMessage', 'queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal',
    ]);
    fireEvent.click(view.getByText('change state'));
    changeAuth({ user: { uid: 'B', getIdToken: token }, generation: 2 });
    expect(register).toHaveBeenCalledTimes(5);
  });

  it('shows the exact frozen preview, does nothing before consent, then reads once and stages the approved payload', async () => {
    mount();
    const raw = input();
    const pending = start(raw);
    const dialog = view.getByRole('dialog');
    expect(within(dialog).getByText(reelId)).toBeTruthy();
    expect(within(dialog).getByText(draft.title)).toBeTruthy();
    expect(dialog.textContent).toContain(draft.body);
    expect(within(dialog).getByText(label)).toBeTruthy();
    expect(within(dialog).getByText('Verify this reel with one API read, then stage a local draft; nothing will be posted.')).toBeTruthy();
    expect(document.activeElement).toBe(within(dialog).getByText('Cancel'));
    expect(dialog.querySelector('img')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(token).not.toHaveBeenCalled();
    expect(state().appealDraft).toBeNull();
    raw.reelId = '0123456789abcdef01234567'; raw.title = 'Changed'; raw.body = 'Changed';
    confirm();
    raw.title = 'Changed after approval'; raw.body = 'Changed after approval';
    // A stale second click cannot cause another verification request.
    expect(await settle(pending)).toEqual({ status: 'staged', draft });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toBe(`${import.meta.env.VITE_API_URL ?? ''}/api/v2/reels/${reelId}/telemetry`);
    expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'GET', signal: expect.any(AbortSignal) });
    expect(state().appealDraft).toEqual({ ...draft, ownerUid: 'A' });
    const region = view.getByRole('region', { name: 'Community appeal draft' });
    expect(within(region).getByRole('status').textContent).toContain('Draft staged');
    expect(region.textContent).toContain(draft.body);
    expect(within(region).getByText(label)).toBeTruthy();
    expect(region.querySelector('img')).toBeNull();
    expect(token).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
    view.unmount();
    mount();
    expect(state().appealDraft).toBeNull();
    expect(view.queryByRole('region', { name: 'Community appeal draft' })).toBeNull();
  });

  it.each(['Cancel', 'Escape', 'close'])('%s cancels without effects and preserves the previous same-user draft', async (mode) => {
    mount(oldDraft);
    const pending = start();
    if (mode === 'Cancel') fireEvent.click(view.getByText('Cancel'));
    else {
      const dialog = view.getByRole('dialog');
      if (mode === 'close') dialog.close();
      fireEvent(dialog, new Event(mode === 'Escape' ? 'cancel' : 'close', { cancelable: true }));
    }
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'USER_CANCELLED' });
    expect(state().appealDraft).toEqual(oldDraft);
    expect(fetch).not.toHaveBeenCalled();
    expect(token).not.toHaveBeenCalled();
  });

  it.each(['signed out', 'auth not ready'])('rejects %s before consent or network', async (mode) => {
    if (mode === 'signed out') auth.user = null;
    else auth.ready = false;
    mount();
    expect(await settle(start())).toEqual({ status: 'error', error: { code: 'UNAUTHENTICATED', message: expect.any(String) } });
    expect(view.queryByRole('dialog')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(token).not.toHaveBeenCalled();
  });

  it('rejects invalid/extra input without showing consent', async () => {
    mount();
    for (const payload of [{ ...input(), approved: true }, { ...input(), reelId: 'clip-01' }, { ...input(), title: ' ' }]) {
      expect(await settle(start(payload))).toMatchObject({ status: 'error', error: { code: 'INVALID_INPUT' } });
    }
    expect(view.queryByRole('dialog')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(['REEL_NOT_FOUND', 'RATE_LIMITED', 'INVALID_RESPONSE', 'NETWORK_ERROR'])('does not stage on %s and shows a safe error', async (code) => {
    mount(oldDraft);
    if (code === 'NETWORK_ERROR') fetch.mockRejectedValue(new Error('private diagnostics'));
    else if (code === 'INVALID_RESPONSE') fetch.mockResolvedValue(response({ privateDocument: true }));
    else fetch.mockResolvedValue(response({ status: 'error', error: {
      code, message: 'private diagnostics', ...(code === 'RATE_LIMITED' ? { retryAfterMs: 2000 } : {}),
    } }, code === 'RATE_LIMITED' ? 429 : 404));
    const pending = start(); confirm();
    const result = await settle(pending);
    expect(result).toMatchObject({ status: 'error', error: { code } });
    if (code === 'RATE_LIMITED') expect(result.error.retryAfterMs).toBe(2000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(state().appealDraft).toEqual(oldDraft);
    expect(view.getByRole('alert').textContent).not.toContain('private');
    expect(post).not.toHaveBeenCalled();
  });

  it('cancels on identity change while previewing, hides and clears the old draft', async () => {
    mount(oldDraft);
    const pending = start();
    changeAuth({ user: { uid: 'B', getIdToken: token }, generation: 2 });
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'SESSION_CHANGED' });
    expect(view.queryByRole('region', { name: 'Community appeal draft' })).toBeNull();
    expect(view.queryByText('Previous draft')).toBeNull();
    expect(state().appealDraft).toBeNull();
    expect(view.queryByRole('dialog')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('invalidates a confirmed read when logout/login returns to the same UID, even with a late response', async () => {
    mount(oldDraft);
    const waiting = deferred();
    fetch.mockReturnValue(waiting.promise);
    const pending = start(); confirm();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    const signal = fetch.mock.calls[0][1].signal;
    // useAuth preserves both transitions in generation even if React batches renders.
    changeAuth({ user: { uid: 'A', getIdToken: token }, generation: 3 });
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'SESSION_CHANGED' });
    expect(signal.aborted).toBe(true);
    const late = response(); waiting.resolve(late);
    await act(async () => {});
    expect(late.json).not.toHaveBeenCalled();
    expect(state().appealDraft).toBeNull();
    expect(view.queryByRole('region', { name: 'Community appeal draft' })).toBeNull();
  });

  it('cancels immediately when auth becomes unready and a later login cannot revive approval', async () => {
    mount(); const pending = start();
    changeAuth({ ready: false });
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'SESSION_CHANGED' });
    changeAuth({ ready: true, generation: 2 });
    expect(view.queryByRole('dialog')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('rechecks live auth authority before staging, even before an auth render commits', async () => {
    let live = { user: auth.user, ready: true, generation: 1 };
    auth.getSessionSnapshot = () => live;
    mount();
    const waiting = deferred(); fetch.mockReturnValue(waiting.promise);
    const pending = start(); confirm();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    live = { user: auth.user, ready: true, generation: 3 };
    waiting.resolve(response());
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'SESSION_CHANGED' });
    expect(state().appealDraft).toBeNull();
    delete auth.getSessionSnapshot;
  });

  it('uses one coordinator for draft and message requests, including a read already in flight', async () => {
    mount();
    const waiting = deferred(); fetch.mockReturnValue(waiting.promise);
    const pending = start(); confirm();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    let message;
    act(() => { message = tool('sendSupportMessage').execute({ text: 'Human-approved message' }); });
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'SUPERSEDED' });
    expect(token).not.toHaveBeenCalled();
    expect(view.getByText('Human-approved message')).toBeTruthy();
    waiting.resolve(response()); await act(async () => {});
    expect(state().appealDraft).toBeNull();
    fireEvent.click(view.getByText('Post message'));
    expect(await settle(message)).toEqual({ status: 'sent' });
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('a draft supersedes a message waiting for a token and prevents the late post', async () => {
    mount();
    const waiting = deferred(); token.mockReturnValue(waiting.promise);
    let message;
    act(() => { message = tool('sendSupportMessage').execute({ text: 'Old message' }); });
    fireEvent.click(view.getByText('Post message'));
    await vi.waitFor(() => expect(token).toHaveBeenCalledTimes(1));
    const pending = start();
    expect((await settle(message)).status).toBe('cancelled');
    waiting.resolve('late token'); await act(async () => {});
    expect(post).not.toHaveBeenCalled();
    fireEvent.click(view.getByText('Cancel'));
    await settle(pending);
  });

  it.each(['preview', 'fetch'])('unmount invalidates %s and detached tool calls cannot restart it', async (phase) => {
    mount();
    const detached = tool();
    const waiting = deferred(); fetch.mockReturnValue(waiting.promise);
    const pending = start();
    if (phase === 'fetch') {
      confirm(); await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    }
    view.unmount();
    expect(await pending).toEqual({ status: 'cancelled', reason: 'UNMOUNTED' });
    expect(await detached.execute(input())).toEqual({ status: 'cancelled', reason: 'UNMOUNTED' });
    expect(register.mock.calls[0][1].signal.aborted).toBe(true);
    const late = response(); waiting.resolve(late); await Promise.resolve();
    expect(late.json).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
  });

  it('keeps room-independent appeal approval when the chat room changes', async () => {
    mount();
    const pending = start();
    fireEvent.click(view.getByText('change room'));
    expect(view.getByRole('dialog')).toBeTruthy();
    confirm();
    expect((await settle(pending)).status).toBe('staged');
    expect(state().appealDraft.title).toBe(draft.title);
  });

  it.each(['before', 'preview', 'fetch'])('execution abort %s stops the invocation', async (phase) => {
    mount();
    const controller = new AbortController();
    const waiting = deferred(); fetch.mockReturnValue(waiting.promise);
    if (phase === 'before') controller.abort();
    const pending = start(input(), { signal: controller.signal });
    if (phase === 'fetch') { confirm(); await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1)); }
    act(() => controller.abort());
    expect(await settle(pending)).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    expect(state().appealDraft).toBeNull();
    expect(view.queryByRole('dialog')).toBeNull();
    if (phase !== 'fetch') expect(fetch).not.toHaveBeenCalled();
    waiting.resolve(response()); await act(async () => {});
    expect(state().appealDraft).toBeNull();
  });
});

import { act, fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import { useAppDispatch } from '../context/appContexts.js';
import useAgentTools from './useAgentTools.js';

const { authState, cleanupSpy, postSpy, registerSpy } = vi.hoisted(() => {
  const cleanupSpy = vi.fn();
  return {
    authState: { user: null, ready: true, generation: 1 },
    cleanupSpy,
    postSpy: vi.fn(async () => ({ _id: 'm1' })),
    registerSpy: vi.fn(() => cleanupSpy),
  };
});

vi.mock('../agent/webmcp.js', () => ({ registerWebMcpTools: registerSpy }));
vi.mock('./useAuth.js', () => ({ default: () => authState }));
vi.mock('../lib/chatApi.js', () => ({ postMessage: postSpy }));

const clip = (id, title) => ({
  _id: id,
  title,
  tag: 'player-a',
  stage: 'practice',
  fps: 240,
  verticalRecoilDeg: 1,
  syncOffsetMs: 2,
});

function Harness() {
  const { consentRequest, answerConsent } = useAgentTools();
  const dispatch = useAppDispatch();
  return (
    <section>
      <p>{consentRequest ? consentRequest.text : 'no request'}</p>
      <output aria-label="destination">{consentRequest ? `${consentRequest.roomName} (${consentRequest.roomId})` : ''}</output>
      <button type="button" onClick={() => dispatch({ type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' })}>room B</button>
      <button type="button" onClick={() => {
        dispatch({ type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' });
        dispatch({ type: 'SET_ROOM', payload: 'evidence-discussion' });
      }}>room round trip</button>
      <button type="button" onClick={() => answerConsent(true)}>
        approve
      </button>
      <button type="button" onClick={() => answerConsent(false)}>
        deny
      </button>
      <button type="button" onClick={() => dispatch({ type: 'SET_PAGE', payload: 2 })}>
        next
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_EVIDENCE', payload: [clip('new', 'New clip')] })}
      >
        replace
      </button>
    </section>
  );
}

const renderHarness = () =>
  render(
    <AppProvider initialOverrides={{ evidenceList: [clip('old', 'Old clip')] }}>
      <Harness />
    </AppProvider>,
  );

const findTool = (name) => registerSpy.mock.calls[0][0].find((tool) => tool.name === name);

describe('useAgentTools', () => {
  beforeEach(() => {
    registerSpy.mockClear();
    cleanupSpy.mockClear();
    postSpy.mockClear();
    authState.user = { uid: 'A', getIdToken: async () => 'token-123' };
  });

  it('registers all five tools once on mount', () => {
    renderHarness();
    expect(registerSpy).toHaveBeenCalledTimes(1);
    const names = registerSpy.mock.calls[0][0].map((tool) => tool.name);
    expect(names).toEqual(['searchEvidenceClips', 'sendSupportMessage', 'queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal']);
  });

  it('runs the cleanup on unmount', () => {
    const view = renderHarness();
    expect(cleanupSpy).not.toHaveBeenCalled();
    view.unmount();
    expect(cleanupSpy).toHaveBeenCalledTimes(1);
  });

  it('does not register again when state changes and still reads the latest clips', async () => {
    const view = renderHarness();
    fireEvent.click(view.getByText('next'));
    fireEvent.click(view.getByText('replace'));
    expect(registerSpy).toHaveBeenCalledTimes(1);
    const { clips } = await findTool('searchEvidenceClips').execute({});
    expect(clips.map((item) => item._id)).toEqual(['new']);
  });

  it('shows the message and posts only after the human approves', async () => {
    const view = renderHarness();
    let pending;
    act(() => {
      pending = findTool('sendSupportMessage').execute({ text: 'Please review clip 3' });
    });
    expect(view.getByText('Please review clip 3')).toBeTruthy();
    expect(postSpy).not.toHaveBeenCalled();
    fireEvent.click(view.getByText('approve'));
    expect(await pending).toEqual({ status: 'sent' });
    expect(postSpy).toHaveBeenCalledWith('evidence-discussion', 'Please review clip 3', 'token-123', expect.any(AbortSignal));
    expect(view.getByText('no request')).toBeTruthy();
  });

  it('does not post when the human denies', async () => {
    const view = renderHarness();
    let pending;
    act(() => {
      pending = findTool('sendSupportMessage').execute({ text: 'hello' });
    });
    fireEvent.click(view.getByText('deny'));
    expect(await pending).toEqual({ status: 'cancelled' });
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('refuses without showing a dialog when nobody is signed in', async () => {
    authState.user = null;
    const view = renderHarness();
    const result = await findTool('sendSupportMessage').execute({ text: 'hello' });
    expect(result.status).toBe('error');
    expect(view.getByText('no request')).toBeTruthy();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('cancels a pending request on unmount', async () => {
    const view = renderHarness();
    let pending;
    act(() => {
      pending = findTool('sendSupportMessage').execute({ text: 'hello' });
    });
    view.unmount();
    expect(await pending).toEqual({ status: 'cancelled' });
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('previews the frozen destination and closes approval on room change, without token/network or re-registration', async () => {
    authState.user.getIdToken = vi.fn(async () => 'token');
    const view = renderHarness();
    let pending;
    act(() => { pending = findTool('sendSupportMessage').execute({ text: 'sample A' }); });
    expect(view.getByLabelText('destination').textContent).toBe('Community Appeal Hub (evidence-discussion)');
    expect(authState.user.getIdToken).not.toHaveBeenCalled();
    fireEvent.click(view.getByText('room B'));
    expect(view.getByText('no request')).toBeTruthy();
    fireEvent.click(view.getByText('approve'));
    expect(await pending).toEqual({ status: 'cancelled' });
    expect(postSpy).not.toHaveBeenCalled();
    expect(registerSpy).toHaveBeenCalledTimes(1);
    act(() => { pending = findTool('sendSupportMessage').execute({ text: 'sample B' }); });
    expect(view.getByLabelText('destination').textContent).toBe('Hen Ho Nhung Khong Yeu (hen-ho-nhung-khong-yeu)');
    fireEvent.click(view.getByText('approve'));
    expect(await pending).toEqual({ status: 'sent' });
    expect(postSpy).toHaveBeenCalledWith('hen-ho-nhung-khong-yeu', 'sample B', 'token', expect.any(AbortSignal));
  });

  it('does not revive approval across a batched A -> B -> A transition', async () => {
    const view = renderHarness();
    let pending;
    act(() => { pending = findTool('sendSupportMessage').execute({ text: 'old A' }); });
    fireEvent.click(view.getByText('room round trip'));
    expect(view.getByText('no request')).toBeTruthy();
    expect(await pending).toEqual({ status: 'cancelled' });
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('cancels a confirmed support message waiting for token when the room changes', async () => {
    let resolve;
    authState.user.getIdToken = vi.fn(() => new Promise(done => { resolve = done; }));
    const view = renderHarness();
    let pending;
    act(() => { pending = findTool('sendSupportMessage').execute({ text: 'waiting A' }); });
    fireEvent.click(view.getByText('approve'));
    await act(async () => { await Promise.resolve(); });
    expect(authState.user.getIdToken).toHaveBeenCalled();
    let result;
    pending.then(value => { result = value; });
    fireEvent.click(view.getByText('room B'));
    await act(async () => { await Promise.resolve(); });
    expect(result).toEqual({ status: 'cancelled' });
    await act(async () => resolve('late token'));
    expect(postSpy).not.toHaveBeenCalled();
  });
});

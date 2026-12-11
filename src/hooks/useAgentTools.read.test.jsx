import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import useAgentTools from './useAgentTools.js';

const { postSpy } = vi.hoisted(() => ({ postSpy: vi.fn() }));
vi.mock('./useAuth.js', () => ({ default: () => ({ user: null }) }));
vi.mock('../lib/chatApi.js', () => ({ postMessage: postSpy }));

const id = 'abcdef0123456789abcdef01';
const common = { reelId: id, simulated: true, simulationLabel: 'SIMULATED DATA - coursework only' };
const telemetry = { status: 'ok', data: {
  ...common, fps: 60, verticalRecoilDeg: 1, syncOffsetMs: 0, fpsStatus: 'NOMINAL',
  sampleCount: 0, stability: { available: false, reason: 'INSUFFICIENT_SAMPLES' },
} };
const timeline = { status: 'ok', data: {
  ...common, banAt: '2026-01-01T00:00:00.000Z', handcamStartAt: '2026-01-01T00:00:00.000Z',
  handcamEndAt: '2026-01-01T00:00:00.000Z', deltaFromStartMs: 0, relation: 'WITHIN_HANDCAM',
} };

function Harness() {
  const { consentRequest } = useAgentTools();
  const state = useAppState();
  const dispatch = useAppDispatch();
  return <section>
    <p>{consentRequest ? 'consent pending' : 'no consent'}</p>
    <output>{JSON.stringify(state)}</output>
    <button type="button" onClick={() => {
      dispatch({ type: 'ADD_MESSAGE', payload: { _id: 'm1', text: 'untrusted chat' }, meta: { roomId: 'evidence-discussion', roomGeneration: 0 } });
      dispatch({ type: 'SET_FILTER_TAG', payload: 'player-a' });
      dispatch({ type: 'SET_PAGE', payload: 2 });
    }}>change state</button>
  </section>;
}
const mount = () => render(<AppProvider initialOverrides={{ evidenceList: [{ _id: 'clip-01' }] }}><Harness /></AppProvider>);

describe('HW2 read tools through the real WebMCP adapter and hook', () => {
  let register;
  const tools = () => register.mock.calls.map(([tool]) => tool);
  beforeEach(() => {
    register = vi.fn(async () => {});
    document.modelContext = { registerTool: register };
    postSpy.mockClear();
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ status: 200, json: async () => url.endsWith('/timeline') ? timeline : telemetry })));
  });
  afterEach(() => { delete document.modelContext; });

  it('registers five tools once and keeps registration stable across messages, filter and page updates', () => {
    const view = mount();
    expect(tools().map((tool) => tool.name)).toEqual([
      'searchEvidenceClips', 'sendSupportMessage', 'queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal',
    ]);
    fireEvent.click(view.getByText('change state'));
    expect(register).toHaveBeenCalledTimes(5);
    expect(new Set(register.mock.calls.map(([, options]) => options.signal)).size).toBe(1);
  });

  it('reads MongoDB IDs while signed out without consent, state writes, chat or endorse', async () => {
    const view = mount();
    const before = view.container.querySelector('output').textContent;
    const reads = tools().slice(2, 4);
    expect(reads).toHaveLength(2);
    expect(await reads[0].execute({ reelId: id.toUpperCase() })).toEqual(telemetry);
    expect(await reads[1].execute({ reelId: id })).toEqual(timeline);
    expect(view.getByText('no consent')).toBeTruthy();
    expect(view.container.querySelector('output').textContent).toBe(before);
    expect(postSpy).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls.every(([url, options]) => url.includes(id) && options.method === 'GET')).toBe(true);
  });

  it('unregisters and explicitly aborts both active reads on unmount, ignoring late responses', async () => {
    const late = [];
    fetch.mockImplementation(() => new Promise((resolve) => { late.push(resolve); }));
    const view = mount();
    const reads = tools().slice(2, 4);
    expect(reads).toHaveLength(2);
    const pending = reads.map((tool) => tool.execute({ reelId: id }));
    const executionSignals = fetch.mock.calls.map(([, options]) => options.signal);
    view.unmount();
    expect(await Promise.all(pending)).toEqual([
      { status: 'cancelled', reason: 'UNMOUNTED' }, { status: 'cancelled', reason: 'UNMOUNTED' },
    ]);
    expect(register.mock.calls[0][1].signal.aborted).toBe(true);
    expect(executionSignals.every((signal) => signal.aborted)).toBe(true);
    const json = vi.fn(async () => telemetry);
    late.forEach((resolve) => resolve({ status: 200, json }));
    await Promise.resolve();
    expect(json).not.toHaveBeenCalled();
    expect(await reads[0].execute({ reelId: id })).toEqual({ status: 'cancelled', reason: 'UNMOUNTED' });
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('leaves the page usable when WebMCP is unsupported or rejects registration', async () => {
    delete document.modelContext;
    const unsupported = mount();
    expect(unsupported.getByText('no consent')).toBeTruthy();
    unsupported.unmount();
    document.modelContext = { registerTool: vi.fn().mockRejectedValue(new Error('unsupported tool')) };
    const rejected = mount();
    await Promise.resolve();
    fireEvent.click(rejected.getByText('change state'));
    expect(rejected.getByText('no consent')).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });
});

import { act, fireEvent, render, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import AppShell from './AppShell.jsx';

const { auth, token } = vi.hoisted(() => ({
  auth: { user: null, ready: true, generation: 1 }, token: vi.fn(async () => 'token'),
}));
vi.mock('../hooks/useAuth.js', () => ({ default: () => auth }));
vi.mock('./EvidenceDashboard.jsx', () => ({ default: () => null }));
vi.mock('./ChatRoom.jsx', () => ({ default: () => null }));

const id = '6b0c6bf4e13bdd6437cda036';
const label = 'SIMULATED DATA - coursework only';
const reel = { _id: id, title: 'Sample reel 1', videoUrl: '/videos/sample-1.mp4', fps: 60, verticalRecoilDeg: 12.4, endorsements: 1 };
const common = { reelId: id, simulated: true, simulationLabel: label };
const telemetry = { status: 'ok', data: {
  ...common, fps: 60, verticalRecoilDeg: 12.4, syncOffsetMs: 0, fpsStatus: 'NOMINAL', sampleCount: 3,
  stability: { available: true, minFps: 58, maxFps: 60, meanFps: 59, rangeFps: 2 },
} };
const timeline = { status: 'ok', data: {
  ...common, banAt: '2026-01-01T12:00:05.000Z', handcamStartAt: '2026-01-01T12:00:00.000Z',
  handcamEndAt: '2026-01-01T12:00:10.000Z', deltaFromStartMs: 5000, relation: 'WITHIN_HANDCAM',
} };

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function close() { this.removeAttribute('open'); };
});

describe('human HW2 controls through existing tools (isolated automated tests, not a browser demo)', () => {
  beforeEach(() => {
    delete document.modelContext;
    auth.user = { uid: 'A', getIdToken: token };
    auth.ready = true;
    auth.generation = 1;
    token.mockClear();
    vi.stubGlobal('fetch', vi.fn(async (url) => Response.json(
      url.endsWith('/telemetry') ? telemetry : url.endsWith('/timeline') ? timeline : [reel],
    )));
  });
  afterEach(() => vi.unstubAllGlobals());

  const mount = () => render(<AppProvider initialOverrides={{ evidenceList: [{ _id: 'clip-01' }] }}><AppShell /></AppProvider>);
  const choose = async (view) => {
    const select = await view.findByRole('combobox', { name: 'MongoDB reel' });
    expect(within(select).queryByText(/clip-01/)).toBeNull();
    fireEvent.change(select, { target: { value: id } });
    fetch.mockClear();
    return select;
  };
  const fill = (view) => {
    fireEvent.change(view.getByLabelText('Appeal title'), { target: { value: 'Review simulated event' } });
    fireEvent.change(view.getByLabelText('Appeal body'), { target: { value: 'Only a fictional coursework example.' } });
    fireEvent.click(view.getByRole('button', { name: 'Request local draft' }));
  };

  it('selects an API reel and renders labelled telemetry/stability and timeline without native WebMCP', async () => {
    const view = mount(); await choose(view);
    fireEvent.click(view.getByRole('button', { name: 'View telemetry' }));
    const stats = await view.findByRole('region', { name: 'Telemetry and FPS statistics' });
    expect(within(stats).getByText(label)).toBeTruthy();
    expect(stats.textContent).toContain('Mean FPS59');
    expect(stats.textContent).toContain('Range FPS2');
    fireEvent.click(view.getByRole('button', { name: 'Compare timeline' }));
    const times = await view.findByRole('region', { name: 'Simulated timeline comparison' });
    expect(within(times).getByText('WITHIN_HANDCAM')).toBeTruthy();
    expect(times.textContent).toContain('5000 ms');
    expect(within(times).getByText(label)).toBeTruthy();
    expect(fetch.mock.calls.map(([url]) => url.split('/').at(-1))).toEqual(['telemetry', 'timeline']);
    expect(token).not.toHaveBeenCalled();
  });

  it('previews the entered payload; Cancel performs no verification GET and creates no draft', async () => {
    const view = mount(); await choose(view); fill(view);
    const dialog = view.getByRole('dialog');
    expect(within(dialog).getByText(id)).toBeTruthy();
    expect(within(dialog).getByText('Review simulated event')).toBeTruthy();
    expect(within(dialog).getByText('Only a fictional coursework example.')).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByText('Cancel'));
    expect(await view.findByText('Draft request cancelled.')).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
    expect(view.queryByRole('region', { name: 'Community appeal draft' })).toBeNull();
    expect(token).not.toHaveBeenCalled();
  });

  it('Confirm makes exactly one telemetry GET and shows the exact local draft; identity changes hide it and reset the form', async () => {
    const view = mount(); await choose(view); fill(view);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(view.getByRole('button', { name: 'Confirm' }));
    const staged = await view.findByRole('region', { name: 'Community appeal draft' });
    expect(within(staged).getByText('Review simulated event')).toBeTruthy();
    expect(within(staged).getByText('Only a fictional coursework example.')).toBeTruthy();
    expect(within(staged).getByText(label)).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toMatch(new RegExp(`/api/v2/reels/${id}/telemetry$`));
    expect(fetch.mock.calls[0][1].method).toBe('GET');
    expect(token).not.toHaveBeenCalled();
    auth.user = { uid: 'B', getIdToken: token }; auth.generation = 2;
    view.rerender(<AppProvider><AppShell /></AppProvider>);
    expect(view.queryByRole('region', { name: 'Community appeal draft' })).toBeNull();
    expect(view.getByLabelText('Appeal body').value).toBe('');
  });

  it('shows a safe 429 with retry timing and does not retry', async () => {
    const view = mount(); await choose(view);
    fetch.mockResolvedValue(Response.json({ status: 'error', error: { code: 'RATE_LIMITED', message: 'Too many read requests', retryAfterMs: 2000 } }, { status: 429 }));
    fireEvent.click(view.getByRole('button', { name: 'View telemetry' }));
    const alert = await view.findByRole('alert');
    expect(alert.textContent).toContain('2 seconds');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('requires actual sign-in for draft requests without a dialog or network attempt', async () => {
    auth.user = null;
    const view = mount(); await choose(view); fill(view);
    expect((await view.findByRole('alert')).textContent).toContain('sign in');
    expect(view.queryByRole('dialog')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('cancels a pending read when selection changes and ignores a late response', async () => {
    const view = mount(); const select = await choose(view);
    let resolve;
    fetch.mockReturnValue(new Promise((done) => { resolve = done; }));
    fireEvent.click(view.getByRole('button', { name: 'View telemetry' }));
    const signal = fetch.mock.calls[0][1].signal;
    fireEvent.change(select, { target: { value: '' } });
    expect(signal.aborted).toBe(true);
    await act(async () => { resolve(Response.json(telemetry)); });
    expect(view.queryByRole('region', { name: 'Telemetry and FPS statistics' })).toBeNull();
  });
});

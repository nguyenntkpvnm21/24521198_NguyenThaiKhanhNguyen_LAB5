import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchReelTelemetry, fetchReelTimeline } from './hw2ReadApi.js';

const id = 'abcdef0123456789abcdef01';
const label = 'SIMULATED DATA - coursework only';
const telemetry = () => ({
  status: 'ok',
  data: {
    reelId: id, simulated: true, simulationLabel: label,
    fps: 60, verticalRecoilDeg: -2, syncOffsetMs: -3, fpsStatus: 'NOMINAL',
    sampleCount: 3,
    stability: { available: true, minFps: 58, maxFps: 60, meanFps: 59, rangeFps: 2 },
  },
});
const timeline = () => ({
  status: 'ok',
  data: {
    reelId: id, simulated: true, simulationLabel: label,
    banAt: '2026-01-01T00:00:01.000Z',
    handcamStartAt: '2026-01-01T00:00:00.000Z',
    handcamEndAt: '2026-01-01T00:00:02.000Z',
    deltaFromStartMs: 1000, relation: 'WITHIN_HANDCAM',
  },
});
const reply = (body, status = 200) => ({ ok: status === 200, status, json: vi.fn(async () => body) });
const errorCode = (code) => ({ status: 'error', error: expect.objectContaining({ code, message: expect.any(String) }) });
const deferred = () => {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};

describe('HW2 read API client', () => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn()));

  it.each([
    ['telemetry', fetchReelTelemetry, telemetry],
    ['timeline', fetchReelTimeline, timeline],
  ])('reads %s by normalized MongoDB ID with only GET and the supplied signal', async (path, read, output) => {
    const controller = new AbortController();
    fetch.mockResolvedValue(reply(output()));
    expect(await read(id.toUpperCase(), controller.signal)).toEqual(output());
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      `${import.meta.env.VITE_API_URL ?? ''}/api/v2/reels/${id}/${path}`,
      { method: 'GET', signal: controller.signal },
    );
  });

  it('retains both insufficient-samples branches without fabricating metrics', async () => {
    for (const sampleCount of [0, 1]) {
      const body = telemetry();
      body.data.sampleCount = sampleCount;
      body.data.stability = { available: false, reason: 'INSUFFICIENT_SAMPLES' };
      fetch.mockResolvedValue(reply(body));
      expect(await fetchReelTelemetry(id)).toEqual(body);
    }
  });

  it('rejects invalid direct IDs before fetching', async () => {
    for (const read of [fetchReelTelemetry, fetchReelTimeline]) {
      for (const bad of ['clip-01', '', null, 123, ` ${id}`]) {
        expect(await read(bad)).toEqual(errorCode('INVALID_INPUT'));
      }
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [400, 'INVALID_INPUT'], [404, 'REEL_NOT_FOUND'], [404, 'DATA_UNAVAILABLE'], [500, 'INTERNAL_ERROR'],
  ])('returns a safe %i %s envelope', async (status, code) => {
    fetch.mockResolvedValue(reply({ status: 'error', error: { code, message: 'private database diagnostics' } }, status));
    const result = await fetchReelTelemetry(id);
    expect(result).toEqual(errorCode(code));
    expect(JSON.stringify(result)).not.toContain('private database diagnostics');
  });

  it('preserves retryAfterMs on 429 without retrying or imposing a client quota', async () => {
    fetch.mockResolvedValueOnce(reply({ status: 'error', error: {
      code: 'RATE_LIMITED', message: 'Too many read requests', retryAfterMs: 1234,
    } }, 429)).mockResolvedValueOnce(reply(telemetry()));
    expect(await fetchReelTelemetry(id)).toEqual({ status: 'error', error: {
      code: 'RATE_LIMITED', message: expect.any(String), retryAfterMs: 1234,
    } });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await fetchReelTelemetry(id)).toEqual(telemetry());
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('rejects corrupt telemetry rather than returning partial or unrelated fields', async () => {
    const changes = [
      (d) => { d.reelId = '0123456789abcdef01234567'; },
      (d) => { d.simulated = false; },
      (d) => { d.simulationLabel = 'real evidence'; },
      (d) => { d.ownerUid = 'private'; },
      (d) => { d.fps = Infinity; },
      (d) => { d.verticalRecoilDeg = '2'; },
      (d) => { d.fpsStatus = 'DESYNC'; },
      (d) => { d.sampleCount = 1; },
      (d) => { d.sampleCount = 2.5; },
      (d) => { d.stability.meanFps = NaN; },
      (d) => { d.stability.meanFps = 61; },
      (d) => { d.stability.rangeFps = 1; },
      (d) => { d.stability.reason = 'INSUFFICIENT_SAMPLES'; },
      (d) => { d.stability = { available: false, reason: 'INSUFFICIENT_SAMPLES' }; },
      (d) => { d.sampleCount = 0; d.stability = { available: false, reason: 'SINGLE_SNAPSHOT' }; },
      (d) => { d.sampleCount = 1; d.stability = { available: false, reason: 'INSUFFICIENT_SAMPLES', minFps: 0 }; },
    ];
    for (const change of changes) {
      const body = telemetry();
      change(body.data);
      fetch.mockResolvedValue(reply(body));
      expect(await fetchReelTelemetry(id)).toEqual(errorCode('INVALID_RESPONSE'));
    }
  });

  it('checks timeline ISO dates, interval, delta and relation before returning', async () => {
    for (const change of [
      (d) => { d.banAt = 'not a date'; },
      (d) => { d.banAt = '2026-01-01T01:00:01.000+01:00'; },
      (d) => { d.handcamEndAt = '2025-01-01T00:00:00.000Z'; },
      (d) => { d.deltaFromStartMs = 999; },
      (d) => { d.relation = 'AFTER_HANDCAM'; },
      (d) => { d.rawDocument = {}; },
    ]) {
      const body = timeline();
      change(body.data);
      fetch.mockResolvedValue(reply(body));
      expect(await fetchReelTimeline(id)).toEqual(errorCode('INVALID_RESPONSE'));
    }
  });

  it('accepts all documented timeline relations and inclusive boundary responses', async () => {
    // Response acceptance only; backend arithmetic has its own focused tests.
    for (const [banAt, deltaFromStartMs, relation] of [
      ['2025-12-31T23:59:59.000Z', -1000, 'BEFORE_HANDCAM'],
      ['2026-01-01T00:00:00.000Z', 0, 'WITHIN_HANDCAM'],
      ['2026-01-01T00:00:02.000Z', 2000, 'WITHIN_HANDCAM'],
      ['2026-01-01T00:00:03.000Z', 3000, 'AFTER_HANDCAM'],
    ]) {
      const body = timeline();
      Object.assign(body.data, { banAt, deltaFromStartMs, relation });
      fetch.mockResolvedValue(reply(body));
      expect(await fetchReelTimeline(id)).toEqual(body);
    }
  });

  it('rejects malformed envelopes, HTTP mismatches and invalid rate-limit details', async () => {
    for (const [body, status] of [
      [null, 200], [{ status: 'ok', data: [] }, 200],
      [{ ...telemetry(), token: 'private' }, 200], [telemetry(), 500],
      [{ status: 'error', error: { code: 'INTERNAL_ERROR', message: 'bad' } }, 200],
      [{ status: 'error', error: { code: 'UNKNOWN', message: 'bad' } }, 500],
      [{ status: 'error', error: { code: 'RATE_LIMITED', message: 'bad' } }, 429],
      [{ status: 'error', error: { code: 'RATE_LIMITED', message: 'bad', retryAfterMs: 0 } }, 429],
    ]) {
      fetch.mockResolvedValue(reply(body, status));
      expect(await fetchReelTelemetry(id)).toEqual(errorCode('INVALID_RESPONSE'));
    }
  });

  it('returns safe transport and JSON errors without raw exception details', async () => {
    fetch.mockRejectedValueOnce(new Error('secret token')).mockResolvedValueOnce({
      ok: true, status: 200, json: async () => { throw new Error('private body'); },
    });
    const network = await fetchReelTelemetry(id);
    expect(network).toEqual(errorCode('NETWORK_ERROR'));
    const malformed = await fetchReelTelemetry(id);
    expect(malformed).toEqual(errorCode('INVALID_RESPONSE'));
    expect(JSON.stringify([network, malformed])).not.toMatch(/secret token|private body/);
  });

  it('does not fetch with an already-aborted signal', async () => {
    const controller = new AbortController();
    controller.abort();
    expect(await fetchReelTimeline(id, controller.signal)).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('settles on abort even if fetch ignores the signal, and does not parse a late response', async () => {
    const waiting = deferred();
    fetch.mockReturnValue(waiting.promise);
    const controller = new AbortController();
    const pending = fetchReelTelemetry(id, controller.signal);
    controller.abort();
    expect(await pending).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    const late = reply(telemetry());
    waiting.resolve(late);
    await Promise.resolve();
    expect(late.json).not.toHaveBeenCalled();
  });

  it('discards JSON that completes after abort during body consumption', async () => {
    const waiting = deferred();
    const json = vi.fn(() => waiting.promise);
    fetch.mockResolvedValue({ ok: true, status: 200, json });
    const controller = new AbortController();
    const pending = fetchReelTimeline(id, controller.signal);
    await vi.waitFor(() => expect(json).toHaveBeenCalled());
    controller.abort();
    expect(await pending).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    waiting.resolve(timeline());
    await Promise.resolve();
  });
});

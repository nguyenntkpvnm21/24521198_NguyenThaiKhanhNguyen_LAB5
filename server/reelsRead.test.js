// @vitest-environment node
import { createServer } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';

const reelId = '507f1f77bcf86cd799439011';
const origin = 'http://localhost:5173';
let app;
let server;
let base;
let otherIpBase;
let reel;
let models;
let readReel;
let now;
let clock;

function makeReel() {
  return {
    _id: reelId,
    title: 'Sample reel',
    videoUrl: '/sample.mp4',
    fps: 60,
    verticalRecoilDeg: 12.4,
    syncOffsetMs: 0,
    endorsements: 4,
    fpsSamples: [{ timestampMs: 0, fps: 60 }, { timestampMs: 1000, fps: 58 }],
    simulatedTimeline: {
      banAt: new Date('2026-01-01T12:00:05.000Z'),
      handcamStartAt: new Date('2026-01-01T12:00:00.000Z'),
      handcamEndAt: new Date('2026-01-01T12:00:10.000Z'),
    },
    privateNote: 'not for public DTOs',
  };
}

function makeApp() {
  return createApp({
    models,
    clientOrigin: origin,
    now: clock,
    verifyIdToken: async () => ({ uid: 'user-1', name: 'Tester' }),
  });
}

beforeAll(async () => {
  server = createServer((req, res) => app(req, res));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  otherIpBase = `http://[::1]:${server.address().port}`;
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  now = 0;
  clock = vi.fn(() => now);
  reel = makeReel();
  readReel = vi.fn(async () => reel);
  models = {
    EvidenceReel: {
      findById: vi.fn(() => ({ lean: readReel })),
      find: () => ({ sort: () => ({ lean: async () => [reel] }) }),
      findByIdAndUpdate: vi.fn(async (_id, update) => ({
        ...reel, endorsements: reel.endorsements + update.$inc.endorsements,
      })),
    },
    AppealSignature: { create: vi.fn(async () => {}), deleteOne: vi.fn(async () => {}) },
    ChatMessage: {
      find: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) }),
      create: vi.fn(async (doc) => ({ _id: 'message-1', ...doc, createdAt: '2026-01-01T00:00:00.000Z' })),
    },
  };
  app = makeApp();
});

async function jsonRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Origin: origin, ...options.headers } });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

function read(kind, id = reelId, { host = base, headers } = {}) {
  return jsonRequest(`${host}/api/v2/reels/${id}/${kind}`, { headers });
}

function fillQuota(count = 100) {
  return Promise.all(Array.from({ length: count }, (_, index) =>
    read(index % 2 === 0 ? 'telemetry' : 'timeline')));
}

describe('HW2 read API DTOs and errors', () => {
  it('returns public telemetry with the exact DTO and normalizes the lookup ID', async () => {
    const result = await read('telemetry', reelId.toUpperCase());
    expect(result.status).toBe(200);
    expect(models.EvidenceReel.findById).toHaveBeenCalledWith(reelId);
    expect(result.body).toEqual({
      status: 'ok',
      data: {
        reelId, simulated: true, simulationLabel: 'SIMULATED DATA - coursework only',
        fps: 60, verticalRecoilDeg: 12.4, syncOffsetMs: 0, sampleCount: 2,
        stability: { available: true, minFps: 58, maxFps: 60, meanFps: 59, rangeFps: 2 },
        fpsStatus: 'NOMINAL',
      },
    });
  });

  it('returns legacy telemetry with insufficient samples and the sync offset default', async () => {
    delete reel.fpsSamples;
    delete reel.syncOffsetMs;
    const result = await read('telemetry');
    expect(result.status).toBe(200);
    expect(result.body.data).toMatchObject({
      syncOffsetMs: 0, sampleCount: 0,
      stability: { available: false, reason: 'INSUFFICIENT_SAMPLES' },
    });
  });

  it('returns the public timeline DTO with ISO UTC dates and no extra fields', async () => {
    const result = await read('timeline');
    expect(result.status).toBe(200);
    expect(result.body).toEqual({
      status: 'ok',
      data: {
        reelId, simulated: true, simulationLabel: 'SIMULATED DATA - coursework only',
        banAt: '2026-01-01T12:00:05.000Z',
        handcamStartAt: '2026-01-01T12:00:00.000Z',
        handcamEndAt: '2026-01-01T12:00:10.000Z',
        deltaFromStartMs: 5000, relation: 'WITHIN_HANDCAM',
      },
    });
  });

  it('rejects invalid IDs before reading the clock, charging quota, or querying', async () => {
    for (const kind of ['telemetry', 'timeline']) {
      const result = await read(kind, 'clip-01');
      expect(result.status).toBe(400);
      expect(result.body).toEqual({
        status: 'error', error: { code: 'INVALID_INPUT', message: 'Invalid reel id' },
      });
    }
    expect(clock).not.toHaveBeenCalled();
    expect(models.EvidenceReel.findById).not.toHaveBeenCalled();
    expect((await fillQuota()).every((result) => result.status === 200)).toBe(true);
  });

  it.each(['telemetry', 'timeline'])('returns REEL_NOT_FOUND for a missing reel on %s', async (kind) => {
    readReel.mockResolvedValue(null);
    const result = await read(kind);
    expect(result.status).toBe(404);
    expect(result.body).toEqual({
      status: 'error', error: { code: 'REEL_NOT_FOUND', message: 'Reel not found' },
    });
  });

  it('distinguishes a missing timeline from a missing reel', async () => {
    reel.simulatedTimeline = null;
    const result = await read('timeline');
    expect(result.status).toBe(404);
    expect(result.body).toEqual({
      status: 'error',
      error: { code: 'DATA_UNAVAILABLE', message: 'Simulated timeline data is unavailable' },
    });
  });

  it.each(['telemetry', 'timeline'])('returns the safe service error for corrupt %s data', async (kind) => {
    if (kind === 'telemetry') reel.fpsSamples.push({ timestampMs: 2000, fps: Number.NaN });
    else reel.simulatedTimeline.handcamEndAt = new Date('invalid');
    const result = await read(kind);
    expect(result.status).toBe(500);
    expect(result.body).toEqual({
      status: 'error', error: { code: 'INTERNAL_ERROR', message: `Invalid stored ${kind} data` },
    });
  });

  it.each(['telemetry', 'timeline'])('returns a safe envelope when the %s lookup fails', async (kind) => {
    readReel.mockRejectedValue(new Error('private database diagnostic'));
    const result = await read(kind);
    expect(result.status).toBe(500);
    expect(result.body).toEqual({
      status: 'error', error: { code: 'INTERNAL_ERROR', message: 'Could not read reel data' },
    });
  });
});

describe('HW2 shared quota integration', () => {
  it('admits 50 telemetry + 50 timeline reads, then rejects without a DB call and exposes Retry-After', async () => {
    const admitted = await fillQuota();
    expect(admitted.every((result) => result.status === 200)).toBe(true);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(100);
    now = 1250;
    const blocked = await read('timeline');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      status: 'error',
      error: { code: 'RATE_LIMITED', message: 'Too many read requests', retryAfterMs: 58750 },
    });
    expect(blocked.headers.get('retry-after')).toBe('59');
    expect(blocked.headers.get('access-control-expose-headers')).toBe('Retry-After');
    expect(blocked.headers.get('access-control-allow-origin')).toBe(origin);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(100);
  });

  it('admits reads again at exactly the 60000ms expiry', async () => {
    await fillQuota();
    now = 59999;
    const blocked = await read('telemetry');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.retryAfterMs).toBe(1);
    now = 60000;
    expect((await read('timeline')).status).toBe(200);
    expect((await read('telemetry')).status).toBe(200);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(102);
  });

  it('isolates actual peer IPs without trusting X-Forwarded-For', async () => {
    await fillQuota();
    expect(app.get('trust proxy')).toBe(false);
    expect((await read('telemetry', reelId, { headers: { 'X-Forwarded-For': '192.0.2.123' } })).status).toBe(429);
    expect((await read('timeline', reelId, { host: otherIpBase })).status).toBe(200);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(101);
  });

  it('owns a separate quota per createApp instance', async () => {
    const firstApp = app;
    await fillQuota();
    expect((await read('telemetry')).status).toBe(429);
    app = makeApp();
    expect((await read('telemetry')).status).toBe(200);
    app = firstApp;
    expect((await read('timeline')).status).toBe(429);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(101);
  });

  it('reserves slots before awaiting the database under concurrent requests', async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    readReel.mockImplementation(async () => { await gate; return reel; });
    let blocked;
    let results;
    const requests = Array.from({ length: 101 }, (_, index) =>
      read(index % 2 === 0 ? 'telemetry' : 'timeline').then((result) => {
        if (result.status === 429) blocked = result;
        return result;
      }));
    try {
      await vi.waitFor(() => expect(blocked?.status).toBe(429), { timeout: 2000, interval: 10 });
      expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(100);
    } finally {
      release();
      results = await Promise.all(requests);
    }
    expect(results.filter((result) => result.status === 200)).toHaveLength(100);
    expect(results.filter((result) => result.status === 429)).toHaveLength(1);
  });

  it('charges admitted 404/500 results without refunding their slots', async () => {
    readReel.mockResolvedValueOnce(null);
    expect((await read('telemetry')).status).toBe(404);
    readReel.mockRejectedValueOnce(new Error('private database diagnostic'));
    expect((await read('timeline')).status).toBe(500);
    reel.simulatedTimeline = null;
    expect((await read('timeline')).status).toBe(404);
    reel.fps = Number.NaN;
    expect((await read('telemetry')).status).toBe(500);
    reel = makeReel();
    expect((await fillQuota(96)).every((result) => result.status === 200)).toBe(true);
    expect((await read('telemetry')).status).toBe(429);
    expect(models.EvidenceReel.findById).toHaveBeenCalledTimes(100);
  });

  it('keeps list, authenticated endorse, and chat outside the HW2 read quota', async () => {
    await fillQuota();
    const list = await jsonRequest(`${base}/api/v2/reels`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]._id).toBe(reelId);
    const endorse = await jsonRequest(`${base}/api/v2/reels/${reelId}/endorse`, {
      method: 'PATCH', headers: { Authorization: 'Bearer good' },
    });
    expect(endorse.status).toBe(200);
    expect(endorse.body.endorsements).toBe(5);
    const history = await jsonRequest(`${base}/api/v2/rooms/room-1/messages`);
    expect(history.status).toBe(200);
    expect(history.body).toEqual([]);
    const message = await jsonRequest(`${base}/api/v2/rooms/room-1/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer good' },
      body: JSON.stringify({ text: 'hello' }),
    });
    expect(message.status).toBe(201);
    expect(message.body.text).toBe('hello');
    expect((await read('telemetry')).status).toBe(429);
  });
});

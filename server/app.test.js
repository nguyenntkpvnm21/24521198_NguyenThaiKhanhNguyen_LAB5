// @vitest-environment node
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { createApp } from './app.js';

let reels;
let updateCalls;
let signatures;
let failUpdate;
let server;
let baseUrl;

const models = {
  EvidenceReel: {
    find: () => ({ sort: () => ({ lean: async () => reels }) }),
    findByIdAndUpdate: async (id, update, options) => {
      if (failUpdate) throw new Error('db down');
      updateCalls.push({ id, update, options });
      const reel = reels.find((item) => item._id === id);
      if (!reel) return null;
      reel.endorsements += update.$inc.endorsements;
      return reel;
    },
  },
  AppealSignature: {
    create: async ({ reelId, voterHash }) => {
      if (reelId === 'bad') {
        const error = new Error('Validation failed');
        error.name = 'ValidationError';
        error.errors = { reelId: { name: 'CastError' } };
        throw error;
      }
      const key = `${reelId}:${voterHash}`;
      if (signatures.has(key)) {
        const error = new Error('E11000 duplicate key');
        error.name = 'MongoServerError';
        error.code = 11000;
        throw error;
      }
      signatures.add(key);
    },
    deleteOne: async ({ reelId, voterHash }) => {
      signatures.delete(`${reelId}:${voterHash}`);
    },
  },
};

async function verifyIdToken(token) {
  if (!token.startsWith('good-')) throw new Error('invalid token');
  return { uid: token.slice(5), name: 'Tester' };
}

function endorse(id, token = 'good-u1') {
  return fetch(`${baseUrl}/api/v2/reels/${id}/endorse`, {
    method: 'PATCH',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

beforeAll(async () => {
  const app = createApp({
    models,
    clientOrigin: 'http://localhost:5173',
    verifyIdToken,
  });
  server = await new Promise((resolve) => {
    const started = app.listen(0, () => resolve(started));
  });
  baseUrl = `http://localhost:${server.address().port}`;
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  updateCalls = [];
  signatures = new Set();
  failUpdate = false;
  reels = [{ _id: 'reel-1', title: 'Sample reel 1', endorsements: 4 }];
});

describe('PATCH /api/v2/reels/:id/endorse', () => {
  it('returns 401 without a token and changes nothing', async () => {
    const res = await endorse('reel-1', null);
    expect(res.status).toBe(401);
    expect(updateCalls).toHaveLength(0);
    expect(signatures.size).toBe(0);
  });

  it('records a signature and increments atomically', async () => {
    const res = await endorse('reel-1');
    expect(res.status).toBe(200);
    expect((await res.json()).endorsements).toBe(5);
    expect(signatures.size).toBe(1);
    expect([...signatures][0]).toMatch(/^reel-1:[0-9a-f]{64}$/);
    expect(updateCalls[0].update).toEqual({ $inc: { endorsements: 1 } });
    expect(updateCalls[0].options).toEqual({ new: true, runValidators: true });
  });

  it('returns 409 for a duplicate vote and does not increment', async () => {
    await endorse('reel-1');
    const res = await endorse('reel-1');
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'Already endorsed' });
    expect(updateCalls).toHaveLength(1);
    expect(reels[0].endorsements).toBe(5);
  });

  it('counts only one of two concurrent requests from the same voter', async () => {
    const results = await Promise.all([endorse('reel-1'), endorse('reel-1')]);
    expect(results.map((res) => res.status).toSorted()).toEqual([200, 409]);
    expect(reels[0].endorsements).toBe(5);
  });

  it('counts different voters separately', async () => {
    const first = await endorse('reel-1', 'good-u1');
    const second = await endorse('reel-1', 'good-u2');
    expect([first.status, second.status]).toEqual([200, 200]);
    expect(reels[0].endorsements).toBe(6);
  });

  it('returns 404 and removes the signature when the reel does not exist', async () => {
    const res = await endorse('missing');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Reel not found' });
    expect(signatures.size).toBe(0);
  });

  it('removes the signature when the counter update fails', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    failUpdate = true;
    const res = await endorse('reel-1');
    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(signatures.size).toBe(0);
  });

  it('returns 400 for a malformed id instead of 500', async () => {
    const res = await endorse('bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/v2/reels', () => {
  it('lists reels', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels`);
    expect(res.status).toBe(200);
    expect(await res.json()).toHaveLength(1);
  });

  it('sends the CORS header for the configured client origin', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels`);
    expect(res.headers.get('access-control-allow-origin')).toBe(
      'http://localhost:5173',
    );
  });
});

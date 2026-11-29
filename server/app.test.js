// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from './app.js';

let reels;
let updateCalls;
let server;
let baseUrl;

const models = {
  EvidenceReel: {
    find: () => ({ sort: () => ({ lean: async () => reels }) }),
    findByIdAndUpdate: async (id, update, options) => {
      if (id === 'bad') {
        const error = new Error('Cast to ObjectId failed');
        error.name = 'CastError';
        throw error;
      }
      updateCalls.push({ id, update, options });
      const reel = reels.find((item) => item._id === id);
      if (!reel) return null;
      reel.endorsements += update.$inc.endorsements;
      return reel;
    },
  },
};

beforeAll(async () => {
  const app = createApp({ models, clientOrigin: 'http://localhost:5173' });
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
  reels = [{ _id: 'reel-1', title: 'Sample reel 1', endorsements: 4 }];
});

describe('PATCH /api/v2/reels/:id/endorse', () => {
  it('increments atomically and returns the updated reel', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels/reel-1/endorse`, {
      method: 'PATCH',
    });
    expect(res.status).toBe(200);
    expect((await res.json()).endorsements).toBe(5);
    expect(updateCalls[0].update).toEqual({ $inc: { endorsements: 1 } });
    expect(updateCalls[0].options).toEqual({ new: true, runValidators: true });
  });

  it('returns 404 when the reel does not exist', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels/missing/endorse`, {
      method: 'PATCH',
    });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Reel not found' });
  });

  it('returns 400 for a malformed id instead of 500', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels/bad/endorse`, {
      method: 'PATCH',
    });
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
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { endorseReel, fetchReels } from './reelsApi.js';

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('reelsApi', () => {
  it('fetchReels returns the parsed list', async () => {
    fetchMock.mockResolvedValue(Response.json([{ _id: 'reel-1' }]));
    expect(await fetchReels()).toEqual([{ _id: 'reel-1' }]);
  });

  it('endorseReel sends PATCH with the ID token and signal and returns the updated reel', async () => {
    fetchMock.mockResolvedValue(Response.json({ _id: 'reel-1', endorsements: 5 }));
    const controller = new AbortController();
    const reel = await endorseReel('reel-1', 'tok-1', controller.signal);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v2\/reels\/reel-1\/endorse$/),
      expect.objectContaining({
        method: 'PATCH',
        headers: { Authorization: 'Bearer tok-1' },
        signal: controller.signal,
      }),
    );
    expect(reel.endorsements).toBe(5);
  });

  it('throws an ApiError carrying the server message on non-2xx', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: 'Reel not found' }, { status: 404 }),
    );
    await expect(endorseReel('missing', 'tok-1')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Reel not found',
    });
  });
});

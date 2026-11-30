import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchMessages, postMessage } from './chatApi.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('chatApi', () => {
  it('fetchMessages returns the room history', async () => {
    const fetchMock = vi.fn(async () => Response.json([{ _id: 'm1' }]));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchMessages('r1')).resolves.toEqual([{ _id: 'm1' }]);
    expect(fetchMock.mock.calls[0][0]).toContain('/api/v2/rooms/r1/messages');
  });

  it('postMessage sends the token in the header and only the text in the body', async () => {
    const fetchMock = vi.fn(async () => Response.json({ _id: 'm1' }, { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    await postMessage('r1', 'hi', 'tok');
    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(options.body)).toEqual({ text: 'hi' });
  });

  it('throws the server error message on a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'Invalid or expired token' }, { status: 401 })),
    );
    await expect(postMessage('r1', 'hi', 'bad')).rejects.toThrow('Invalid or expired token');
  });
});
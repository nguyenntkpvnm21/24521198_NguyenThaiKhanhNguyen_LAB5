// @vitest-environment node
import { createServer } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';

const ORIGIN = 'http://localhost:5173';

let rows = [];
const ChatMessage = {
  find: vi.fn((filter) => {
    const matched = rows.filter((row) => row.roomId === filter.roomId);
    const chain = {
      sort: () => chain,
      limit: () => chain,
      // Newest first, like sort({ createdAt: -1 })
      lean: async () => matched.toReversed(),
    };
    return chain;
  }),
  create: vi.fn(async (doc) => {
    const row = { _id: `id-${rows.length + 1}`, createdAt: '2026-01-01T00:00:00.000Z', ...doc };
    rows.push(row);
    return row;
  }),
};

const verifyIdToken = vi.fn(async (token) => {
  if (token === 'good') return { uid: 'u1', name: 'Ann' };
  if (token === 'noname') return { uid: 'u2' };
  throw new Error('invalid token');
});

let server;
let base;

beforeAll(async () => {
  const app = createApp({ models: { ChatMessage }, clientOrigin: ORIGIN, verifyIdToken });
  server = createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  rows = [];
  vi.clearAllMocks();
});

const post = (body, token = 'good', room = 'room-1') =>
  fetch(`${base}/api/v2/rooms/${room}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

describe('GET /api/v2/rooms/:roomId/messages', () => {
  it('returns the room history oldest first and only for that room', async () => {
    rows = [
      { _id: 'a', roomId: 'room-1', text: 'first' },
      { _id: 'b', roomId: 'room-2', text: 'other room' },
      { _id: 'c', roomId: 'room-1', text: 'second' },
    ];
    const res = await fetch(`${base}/api/v2/rooms/room-1/messages`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.map((m) => m.text)).toEqual(['first', 'second']);
  });
});

describe('POST /api/v2/rooms/:roomId/messages', () => {
  it('rejects a request without a token with 401 and stores nothing', async () => {
    const res = await post({ text: 'hi' }, null);
    expect(res.status).toBe(401);
    expect(ChatMessage.create).not.toHaveBeenCalled();
  });

  it('rejects an invalid token with 401', async () => {
    const res = await post({ text: 'hi' }, 'bad');
    expect(res.status).toBe(401);
    expect(ChatMessage.create).not.toHaveBeenCalled();
  });

  it('stores a trimmed message with the sender taken from the token', async () => {
    const res = await post({ text: '  hello  ' });
    expect(res.status).toBe(201);
    expect(ChatMessage.create).toHaveBeenCalledWith({
      roomId: 'room-1',
      text: 'hello',
      senderUid: 'u1',
      senderName: 'Ann',
      role: 'member',
    });
    const body = await res.json();
    expect(Object.keys(body).toSorted()).toEqual(['_id', 'createdAt', 'senderName', 'text']);
  });

  it('ignores sender and role fields sent in the body', async () => {
    await post({ text: 'hi', senderUid: 'evil', senderName: 'Evil', role: 'admin' });
    expect(ChatMessage.create).toHaveBeenCalledWith(
      expect.objectContaining({ senderUid: 'u1', senderName: 'Ann', role: 'member' }),
    );
  });

  it('falls back to Anonymous when the token has no name', async () => {
    await post({ text: 'hi' }, 'noname');
    expect(ChatMessage.create).toHaveBeenCalledWith(
      expect.objectContaining({ senderUid: 'u2', senderName: 'Anonymous' }),
    );
  });

  it.each([
    ['empty text', { text: '   ' }],
    ['missing text', {}],
    ['non-string text', { text: 42 }],
    ['text over 500 characters', { text: 'x'.repeat(501) }],
  ])('returns 400 for %s', async (_label, body) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect(ChatMessage.create).not.toHaveBeenCalled();
  });
});

describe('CORS for chat', () => {
  it('allows POST and the Authorization header', async () => {
    const res = await fetch(`${base}/api/v2/rooms/room-1/messages`, { method: 'OPTIONS' });
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-methods')).toContain('POST');
    expect(res.headers.get('access-control-allow-headers')).toContain('Authorization');
  });
});
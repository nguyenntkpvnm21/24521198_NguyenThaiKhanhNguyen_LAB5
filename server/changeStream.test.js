// @vitest-environment node
import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startMessageStream } from './changeStream.js';

let streams;
let ChatMessage;
let pusher;
let onError;

beforeEach(() => {
  vi.useFakeTimers();
  streams = [];
  ChatMessage = {
    watch: vi.fn(() => {
      const stream = new EventEmitter();
      stream.close = vi.fn(async () => {});
      streams.push(stream);
      return stream;
    }),
  };
  pusher = { trigger: vi.fn(async () => {}) };
  onError = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
});

const start = () =>
  startMessageStream({ ChatMessage, pusher, onError, retryDelayMs: 1000, maxRetries: 2 });

const insert = {
  fullDocument: {
    _id: 'm1',
    roomId: 'evidence-discussion',
    text: 'hello',
    senderUid: 'u1',
    senderName: 'Ann',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
};

describe('startMessageStream', () => {
  it('scopes inserts to the two contracted chat rooms', () => {
    start();
    expect(ChatMessage.watch).toHaveBeenCalledWith([{ $match: {
      operationType: 'insert',
      'fullDocument.roomId': { $in: ['evidence-discussion', 'hen-ho-nhung-khong-yeu'] },
    } }]);
  });

  it('publishes each insert to the room channel without leaking the sender uid', () => {
    start();
    streams[0].emit('change', insert);
    expect(pusher.trigger).toHaveBeenCalledWith('room-evidence-discussion', 'chat-message', {
      _id: 'm1',
      text: 'hello',
      senderName: 'Ann',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('publishes a room B insert only to the room B channel', () => {
    start();
    streams[0].emit('change', { fullDocument: { ...insert.fullDocument, roomId: 'hen-ho-nhung-khong-yeu' } });
    expect(pusher.trigger).toHaveBeenCalledTimes(1);
    expect(pusher.trigger).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu', 'chat-message', {
      _id: 'm1', text: 'hello', senderName: 'Ann', createdAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('reports a failed publish and keeps the stream open', async () => {
    pusher.trigger.mockRejectedValueOnce(new Error('pusher down'));
    start();
    streams[0].emit('change', insert);
    await vi.advanceTimersByTimeAsync(0);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'pusher down' }));
    expect(ChatMessage.watch).toHaveBeenCalledTimes(1);
  });

  it('reopens the stream once after an error followed by a close', async () => {
    start();
    streams[0].emit('error', new Error('boom'));
    streams[0].emit('close');
    expect(ChatMessage.watch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(ChatMessage.watch).toHaveBeenCalledTimes(2);
  });

  it('gives up after maxRetries and reports it', async () => {
    start();
    streams[0].emit('error', new Error('boom'));
    await vi.advanceTimersByTimeAsync(1000);
    streams[1].emit('error', new Error('boom'));
    await vi.advanceTimersByTimeAsync(1000);
    streams[2].emit('error', new Error('boom'));
    await vi.advanceTimersByTimeAsync(5000);
    expect(ChatMessage.watch).toHaveBeenCalledTimes(3);
    expect(onError).toHaveBeenLastCalledWith(
      expect.objectContaining({ message: 'Change stream stopped after 2 retries' }),
    );
  });

  it('stop() closes the stream and cancels a pending reopen', async () => {
    const { stop } = start();
    streams[0].emit('error', new Error('boom'));
    await stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(streams[0].close).toHaveBeenCalled();
    expect(ChatMessage.watch).toHaveBeenCalledTimes(1);
  });
});

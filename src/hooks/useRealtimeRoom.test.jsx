import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppDispatchContext, AppStateContext } from '../context/appContexts.js';
import useRealtimeRoom from './useRealtimeRoom.js';

const { pushers } = vi.hoisted(() => ({ pushers: [] }));

vi.mock('pusher-js', () => {
  class FakePusher {
    constructor(key, options) {
      this.key = key;
      this.options = options;
      this.handlers = {};
      this.channel = {
        bind: vi.fn((event, callback) => {
          this.handlers[event] = callback;
        }),
        unbind_all: vi.fn(),
      };
      this.subscribe = vi.fn(() => this.channel);
      this.unsubscribe = vi.fn();
      this.disconnect = vi.fn();
      pushers.push(this);
    }
  }
  return { default: FakePusher };
});

let dispatch;
const wrapper = ({ children }) => (
  <AppStateContext.Provider value={{ roomGeneration: 0 }}>
    <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
  </AppStateContext.Provider>
);
const setup = (roomId) =>
  renderHook(({ id }) => useRealtimeRoom(id), { wrapper, initialProps: { id: roomId } });

beforeEach(() => {
  pushers.length = 0;
  dispatch = vi.fn();
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'test-cluster');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('useRealtimeRoom', () => {
  it('connects with the env key and subscribes to the room channel', () => {
    setup('r1');
    expect(pushers).toHaveLength(1);
    expect(pushers[0].key).toBe('test-key');
    expect(pushers[0].options).toEqual({ cluster: 'test-cluster' });
    expect(pushers[0].subscribe).toHaveBeenCalledWith('room-r1');
  });

  it('dispatches ADD_MESSAGE for each chat-message event', () => {
    setup('r1');
    const payload = { _id: 'm1', text: 'hi', senderName: 'Ann', createdAt: 'now' };
    pushers[0].handlers['chat-message'](payload);
    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_MESSAGE', payload, meta: { roomId: 'r1', roomGeneration: 0 } });
  });

  it('does not open a new connection when it re-renders with the same room', () => {
    const { rerender } = setup('r1');
    rerender({ id: 'r1' });
    expect(pushers).toHaveLength(1);
  });

  it('releases the channel and the socket on unmount', () => {
    const { unmount } = setup('r1');
    unmount();
    expect(pushers[0].channel.unbind_all).toHaveBeenCalled();
    expect(pushers[0].unsubscribe).toHaveBeenCalledWith('room-r1');
    expect(pushers[0].disconnect).toHaveBeenCalled();
  });

  it('closes the old connection before opening one for the new room', () => {
    const { rerender } = setup('r1');
    rerender({ id: 'r2' });
    expect(pushers[0].disconnect).toHaveBeenCalled();
    expect(pushers).toHaveLength(2);
    expect(pushers[1].subscribe).toHaveBeenCalledWith('room-r2');
  });

  it('opens nothing without a room id', () => {
    setup('');
    expect(pushers).toHaveLength(0);
  });

  it('drops stale callbacks after switch/unmount and rejects a foreign room payload on the current channel', () => {
    const view = setup('r1');
    const old = pushers[0].handlers['chat-message'];
    view.rerender({ id: 'r2' });
    old({ _id: 'old' });
    const current = pushers[1].handlers['chat-message'];
    current({ _id: 'foreign', roomId: 'r1' });
    expect(dispatch).not.toHaveBeenCalled();
    current({ _id: 'correct', roomId: 'r2' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_MESSAGE', payload: { _id: 'correct', roomId: 'r2' }, meta: { roomId: 'r2', roomGeneration: 0 } });
    view.unmount(); dispatch.mockClear(); current({ _id: 'after-unmount' });
    expect(dispatch).not.toHaveBeenCalled();
  });
});

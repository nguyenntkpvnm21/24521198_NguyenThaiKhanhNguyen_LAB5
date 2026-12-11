import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

const message = (id) => ({
  _id: id,
  text: `text ${id}`,
  senderName: 'Ann',
  createdAt: '2026-01-01T00:00:00.000Z',
});
const meta = { roomId: 'evidence-discussion', roomGeneration: 0 };

describe('chat state', () => {
  it('starts with an empty message list and the default room', () => {
    expect(initialState.messages).toEqual([]);
    expect(initialState.activeRoom).toBe('evidence-discussion');
  });

  it('SET_ROOM changes the room and clears the messages', () => {
    const state = { ...initialState, messages: [message('1')] };
    const next = appReducer(state, { type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' });
    expect(next.activeRoom).toBe('hen-ho-nhung-khong-yeu');
    expect(next.roomGeneration).toBe(1);
    expect(next.messages).toEqual([]);
  });

  it('ADD_MESSAGE appends without mutating the previous state', () => {
    const state = { ...initialState, messages: [message('1')] };
    const next = appReducer(state, { type: 'ADD_MESSAGE', payload: message('2'), meta });
    expect(next.messages.map((m) => m._id)).toEqual(['1', '2']);
    expect(state.messages).toHaveLength(1);
  });

  it('ADD_MESSAGE ignores a duplicate _id and keeps the same state reference', () => {
    const state = { ...initialState, messages: [message('1')] };
    expect(appReducer(state, { type: 'ADD_MESSAGE', payload: message('1'), meta })).toBe(state);
  });

  it('SET_MESSAGES loads history and keeps live messages that arrived earlier', () => {
    const state = { ...initialState, messages: [message('3')] };
    const next = appReducer(state, {
      type: 'SET_MESSAGES',
      meta,
      payload: [message('1'), message('2'), message('3')],
    });
    expect(next.messages.map((m) => m._id)).toEqual(['1', '2', '3']);
    const next2 = appReducer(state, { type: 'SET_MESSAGES', payload: [message('1'), message('2')], meta });
    expect(next2.messages.map((m) => m._id)).toEqual(['1', '2', '3']);
  });

  it('rejects unscoped/foreign data and old A actions after a round trip; selecting the same room is a no-op', () => {
    const state = Object.freeze({ ...initialState, messages: Object.freeze([]) });
    expect(appReducer(state, { type: 'SET_ROOM', payload: state.activeRoom })).toBe(state);
    expect(appReducer(state, { type: 'SET_ROOM', payload: 'unknown' })).toBe(state);
    for (const action of [
      { type: 'ADD_MESSAGE', payload: message('x') },
      { type: 'ADD_MESSAGE', payload: { ...message('x'), roomId: 'other' }, meta },
      { type: 'SET_MESSAGES', payload: [message('x')], meta: { ...meta, roomId: 'other' } },
    ]) expect(appReducer(state, action)).toBe(state);
    const roomB = appReducer(state, { type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' });
    const roomA = appReducer(roomB, { type: 'SET_ROOM', payload: meta.roomId });
    expect(roomA.roomGeneration).toBe(2);
    expect(appReducer(roomA, { type: 'SET_MESSAGES', payload: [message('old')], meta })).toBe(roomA);
  });
});

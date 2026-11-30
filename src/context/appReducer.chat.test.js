import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

const message = (id) => ({
  _id: id,
  text: `text ${id}`,
  senderName: 'Ann',
  createdAt: '2026-01-01T00:00:00.000Z',
});

describe('chat state', () => {
  it('starts with an empty message list and the default room', () => {
    expect(initialState.messages).toEqual([]);
    expect(initialState.activeRoom).toBe('evidence-discussion');
  });

  it('SET_ROOM changes the room and clears the messages', () => {
    const state = { ...initialState, messages: [message('1')] };
    const next = appReducer(state, { type: 'SET_ROOM', payload: 'room-2' });
    expect(next.activeRoom).toBe('room-2');
    expect(next.messages).toEqual([]);
  });

  it('ADD_MESSAGE appends without mutating the previous state', () => {
    const state = { ...initialState, messages: [message('1')] };
    const next = appReducer(state, { type: 'ADD_MESSAGE', payload: message('2') });
    expect(next.messages.map((m) => m._id)).toEqual(['1', '2']);
    expect(state.messages).toHaveLength(1);
  });

  it('ADD_MESSAGE ignores a duplicate _id and keeps the same state reference', () => {
    const state = { ...initialState, messages: [message('1')] };
    expect(appReducer(state, { type: 'ADD_MESSAGE', payload: message('1') })).toBe(state);
  });

  it('SET_MESSAGES loads history and keeps live messages that arrived earlier', () => {
    const state = { ...initialState, messages: [message('3')] };
    const next = appReducer(state, {
      type: 'SET_MESSAGES',
      payload: [message('1'), message('2'), message('3')],
    });
    expect(next.messages.map((m) => m._id)).toEqual(['1', '2', '3']);
    const next2 = appReducer(state, { type: 'SET_MESSAGES', payload: [message('1'), message('2')] });
    expect(next2.messages.map((m) => m._id)).toEqual(['1', '2', '3']);
  });
});
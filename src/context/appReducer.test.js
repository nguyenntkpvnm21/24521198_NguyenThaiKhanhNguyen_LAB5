import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('initialState', () => {
  it('matches the state contract', () => {
    expect(initialState).toEqual({
      theme: 'dark',
      activeTab: 'reels',
      evidenceList: [],
      filterTag: '',
      filterStage: '',
      currentPage: 1,
      pageSize: 6,
      activeRoom: 'evidence-discussion',
      messages: [],
    });
  });
});

describe('appReducer', () => {
  it('TOGGLE_THEME flips dark to light', () => {
    const next = appReducer(initialState, { type: 'TOGGLE_THEME' });
    expect(next.theme).toBe('light');
  });

  it('TOGGLE_THEME flips light back to dark', () => {
    const light = { ...initialState, theme: 'light' };
    expect(appReducer(light, { type: 'TOGGLE_THEME' }).theme).toBe('dark');
  });

  it('returns a new object and keeps the other fields', () => {
    const next = appReducer(initialState, { type: 'TOGGLE_THEME' });
    expect(next).not.toBe(initialState);
    expect(next.activeTab).toBe(initialState.activeTab);
    expect(next.pageSize).toBe(initialState.pageSize);
  });

  it('never mutates the previous state', () => {
    const frozen = Object.freeze({ ...initialState });
    const snapshot = { ...initialState };
    appReducer(frozen, { type: 'TOGGLE_THEME' });
    appReducer(frozen, { type: 'SET_TAB', payload: 'chat' });
    expect(frozen).toEqual(snapshot);
  });

  it('SET_TAB sets activeTab', () => {
    const next = appReducer(initialState, { type: 'SET_TAB', payload: 'chat' });
    expect(next.activeTab).toBe('chat');
  });

  it('returns the same state reference for an unknown action', () => {
    expect(appReducer(initialState, { type: 'NOPE' })).toBe(initialState);
  });

  it('is deterministic for the same input', () => {
    const a = appReducer(initialState, { type: 'TOGGLE_THEME' });
    const b = appReducer(initialState, { type: 'TOGGLE_THEME' });
    expect(a).toEqual(b);
  });
});

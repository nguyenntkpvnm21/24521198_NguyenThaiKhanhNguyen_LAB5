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
      roomGeneration: 0,
      messages: [],
      appealDraft: null,
    });
  });
});

describe('appReducer', () => {
  it('stages an allowlisted detached draft and preserves unrelated frozen state', () => {
    const state = Object.freeze({ ...initialState, messages: Object.freeze([]) });
    const payload = Object.freeze({
      reelId: 'abcdef0123456789abcdef01', title: 'Review', body: 'Simulated case',
      ownerUid: 'A', simulated: true, simulationLabel: 'SIMULATED DATA - coursework only', secret: 'omit',
    });
    const next = appReducer(state, { type: 'STAGE_APPEAL_DRAFT', payload });
    const { secret: omitted, ...expected } = payload;
    expect(omitted).toBe('omit');
    expect(next).toEqual({ ...state, appealDraft: expected });
    expect(next.appealDraft).not.toBe(payload);
    expect(state.appealDraft).toBeNull();
    expect(next.messages).toBe(state.messages);
  });

  it('replaces a draft and clears it without changing the prior state', () => {
    const draft = Object.freeze({ reelId: 'abcdef0123456789abcdef01', title: 'Old', body: 'Old', ownerUid: 'A' });
    const state = Object.freeze({ ...initialState, appealDraft: draft });
    const next = appReducer(state, { type: 'STAGE_APPEAL_DRAFT', payload: { ...draft, title: 'New' } });
    expect(next.appealDraft.title).toBe('New');
    expect(state.appealDraft.title).toBe('Old');
    expect(appReducer(state, { type: 'CLEAR_APPEAL_DRAFT' })).toEqual({ ...state, appealDraft: null });
  });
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

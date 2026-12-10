import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('SET_FILTER_STAGE', () => {
  it('sets filterStage and returns to page 1', () => {
    const onPageThree = { ...initialState, currentPage: 3 };
    const next = appReducer(onPageThree, {
      type: 'SET_FILTER_STAGE',
      payload: 'final',
    });
    expect(next.filterStage).toBe('final');
    expect(next.currentPage).toBe(1);
  });

  it('does not touch filterTag and does not mutate the previous state', () => {
    const before = { ...initialState, filterTag: 'player-a' };
    const snapshot = { ...before };
    const next = appReducer(before, { type: 'SET_FILTER_STAGE', payload: 'group' });
    expect(next.filterTag).toBe('player-a');
    expect(before).toEqual(snapshot);
  });
});

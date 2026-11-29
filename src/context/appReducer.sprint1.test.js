import { describe, expect, it } from 'vitest'
import { appReducer, initialState } from './appReducer.js'

const clips = [{ _id: 'clip-01' }, { _id: 'clip-02' }]

describe('appReducer Sprint 1 actions', () => {
  it('SET_PAGE stores the requested page', () => {
    const next = appReducer(initialState, { type: 'SET_PAGE', payload: 3 })
    expect(next.currentPage).toBe(3)
  })

  it('SET_PAGE falls back to page 1 for invalid values', () => {
    for (const payload of [0, -3, Number.NaN, 'abc']) {
      const next = appReducer(initialState, { type: 'SET_PAGE', payload })
      expect(next.currentPage).toBe(1)
    }
  })

  it('SET_EVIDENCE replaces the list and resets to page 1', () => {
    const state = { ...initialState, currentPage: 4 }
    const next = appReducer(state, { type: 'SET_EVIDENCE', payload: clips })
    expect(next.evidenceList).toBe(clips)
    expect(next.currentPage).toBe(1)
  })

  it('SET_FILTER_TAG stores the tag and resets to page 1', () => {
    const state = { ...initialState, currentPage: 4 }
    const next = appReducer(state, { type: 'SET_FILTER_TAG', payload: 'player-a' })
    expect(next.filterTag).toBe('player-a')
    expect(next.currentPage).toBe(1)
  })

  it('returns new objects and never mutates the previous state', () => {
    const state = { ...initialState, evidenceList: clips }
    const snapshot = structuredClone(state)
    const next = appReducer(state, { type: 'SET_PAGE', payload: 2 })
    expect(next).not.toBe(state)
    expect(state).toEqual(snapshot)
  })
})
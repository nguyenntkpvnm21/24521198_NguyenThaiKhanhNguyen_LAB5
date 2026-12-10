import { describe, expect, it } from 'vitest';
import { filterClips, getFilterOptions } from './filterClips.js';

const clips = [
  { _id: 'a', tag: 'player-a', stage: 'group' },
  { _id: 'b', tag: 'player-b', stage: 'group' },
  { _id: 'c', tag: 'player-a', stage: 'final' },
];

describe('filterClips', () => {
  it('returns every clip when no filter is set', () => {
    expect(filterClips(clips, { tag: '', stage: '' })).toHaveLength(3);
    expect(filterClips(clips)).toHaveLength(3);
  });

  it('filters by tag', () => {
    expect(filterClips(clips, { tag: 'player-a' }).map((c) => c._id)).toEqual([
      'a',
      'c',
    ]);
  });

  it('filters by stage', () => {
    expect(filterClips(clips, { stage: 'group' }).map((c) => c._id)).toEqual([
      'a',
      'b',
    ]);
  });

  it('combines tag and stage', () => {
    expect(
      filterClips(clips, { tag: 'player-a', stage: 'final' }).map((c) => c._id),
    ).toEqual(['c']);
  });

  it('returns an empty array when nothing matches', () => {
    expect(filterClips(clips, { tag: 'player-b', stage: 'final' })).toEqual([]);
  });

  it('does not mutate the input', () => {
    const copy = [...clips];
    filterClips(clips, { tag: 'player-a' });
    expect(clips).toEqual(copy);
  });
});

describe('getFilterOptions', () => {
  it('returns sorted unique values and skips missing ones', () => {
    const withGap = [...clips, { _id: 'd' }];
    expect(getFilterOptions(withGap, 'tag')).toEqual(['player-a', 'player-b']);
    expect(getFilterOptions(withGap, 'stage')).toEqual(['final', 'group']);
  });
});

import { describe, expect, it } from 'vitest';
import { paginate } from './paginate.js';

const items = Array.from({ length: 14 }, (_, i) => ({ _id: `id-${i + 1}` }));

describe('paginate', () => {
  it('returns the first page of a longer list', () => {
    const result = paginate(items, 1, 6);
    expect(result.totalPages).toBe(3);
    expect(result.page).toBe(1);
    expect(result.visibleItems).toHaveLength(6);
    expect(result.visibleItems[0]._id).toBe('id-1');
  });

  it('returns a partial last page', () => {
    const result = paginate(items, 3, 6);
    expect(result.visibleItems.map((item) => item._id)).toEqual(['id-13', 'id-14']);
  });

  it('clamps a page above the last page', () => {
    const result = paginate(items, 99, 6);
    expect(result.page).toBe(3);
    expect(result.visibleItems).toHaveLength(2);
  });

  it('clamps page 0, negative pages and NaN to page 1', () => {
    expect(paginate(items, 0, 6).page).toBe(1);
    expect(paginate(items, -4, 6).page).toBe(1);
    expect(paginate(items, Number.NaN, 6).page).toBe(1);
  });

  it('handles an empty list with one empty page', () => {
    expect(paginate([], 1, 6)).toEqual({ totalPages: 1, page: 1, visibleItems: [] });
  });

  it('does not mutate the input array', () => {
    const frozen = Object.freeze([...items]);
    expect(() => paginate(frozen, 2, 6)).not.toThrow();
    expect(frozen).toHaveLength(14);
  });

  it('treats an invalid page size as 1', () => {
    expect(paginate(items, 1, 0).visibleItems).toHaveLength(1);
    expect(paginate(items, 1, 0).totalPages).toBe(14);
  });
});
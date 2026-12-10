import { describe, expect, it } from 'vitest';
import { getFpsStatus } from './fpsStatus.js';

describe('getFpsStatus', () => {
  it('is NOMINAL from 59.4 fps upward', () => {
    expect(getFpsStatus(60)).toBe('NOMINAL');
    expect(getFpsStatus(59.4)).toBe('NOMINAL');
  });

  it('is MARGINAL from 55 up to below 59.4', () => {
    expect(getFpsStatus(59.39)).toBe('MARGINAL');
    expect(getFpsStatus(55)).toBe('MARGINAL');
  });

  it('is DESYNC below 55 or for a non-numeric value', () => {
    expect(getFpsStatus(54.9)).toBe('DESYNC');
    expect(getFpsStatus(Number.NaN)).toBe('DESYNC');
    expect(getFpsStatus(undefined)).toBe('DESYNC');
  });
});

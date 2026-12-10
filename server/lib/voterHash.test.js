// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { hashVoter } from './voterHash.js';

describe('hashVoter', () => {
  it('returns a 64-character sha256 hex digest', () => {
    expect(hashVoter('127.0.0.1', 'uid-1')).toMatch(/^[0-9a-f]{64}$/);
  });

  it('is stable for the same ip and uid', () => {
    expect(hashVoter('127.0.0.1', 'uid-1')).toBe(hashVoter('127.0.0.1', 'uid-1'));
  });

  it('differs when the ip or the uid differs', () => {
    const base = hashVoter('127.0.0.1', 'uid-1');
    expect(hashVoter('127.0.0.2', 'uid-1')).not.toBe(base);
    expect(hashVoter('127.0.0.1', 'uid-2')).not.toBe(base);
  });

  it('does not contain the raw uid', () => {
    expect(hashVoter('127.0.0.1', 'uid-secret')).not.toContain('uid-secret');
  });
});
// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { createReadQuota } from './readQuota.js';

let now;
let quota;

beforeEach(() => {
  now = 0;
  quota = createReadQuota({ now: () => now });
});

function reserve(count, ip = '192.0.2.1') {
  for (let index = 0; index < count; index += 1) {
    expect(quota.reserve(ip)).toEqual({ allowed: true });
  }
}

describe('shared HW2 read quota', () => {
  it('reserves 100 slots synchronously and rejects request 101', () => {
    reserve(100);
    expect(quota.reserve('192.0.2.1')).toEqual({ allowed: false, retryAfterMs: 60000 });
  });

  it('expires at exactly 60000ms and rejected requests do not extend the window', () => {
    reserve(100);
    now = 59999;
    expect(quota.reserve('192.0.2.1')).toEqual({ allowed: false, retryAfterMs: 1 });
    now = 60000;
    reserve(100);
    expect(quota.reserve('192.0.2.1')).toEqual({ allowed: false, retryAfterMs: 60000 });
  });

  it('uses a rolling window and expires only the oldest slots', () => {
    reserve(50);
    now = 30000;
    reserve(50);
    now = 60000;
    reserve(50);
    expect(quota.reserve('192.0.2.1')).toEqual({ allowed: false, retryAfterMs: 30000 });
  });

  it('keeps different IP budgets independent', () => {
    reserve(100, '192.0.2.1');
    reserve(100, '192.0.2.2');
    expect(quota.reserve('192.0.2.1').allowed).toBe(false);
    expect(quota.reserve('192.0.2.2').allowed).toBe(false);
  });

  it('lazily removes expired IP buckets while retaining active buckets', () => {
    expect(quota.bucketCount).toBe(0);
    reserve(1, '192.0.2.1');
    now = 30000;
    reserve(1, '192.0.2.2');
    expect(quota.bucketCount).toBe(2);
    now = 60000;
    reserve(1, '192.0.2.3');
    expect(quota.bucketCount).toBe(2);
    now = 90000;
    reserve(1, '192.0.2.4');
    expect(quota.bucketCount).toBe(2);
  });
});

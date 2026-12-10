// @vitest-environment node
import { describe, expect, it } from 'vitest';
import AppealSignature from './AppealSignature.js';

describe('AppealSignature model', () => {
  it('has a unique compound index on reelId and voterHash', () => {
    const found = AppealSignature.schema
      .indexes()
      .find(([fields]) => fields.reelId === 1 && fields.voterHash === 1);
    expect(found).toBeTruthy();
    expect(found[1].unique).toBe(true);
  });

  it('requires reelId and voterHash', () => {
    const error = new AppealSignature({}).validateSync();
    expect(error.errors.reelId).toBeTruthy();
    expect(error.errors.voterHash).toBeTruthy();
  });
});
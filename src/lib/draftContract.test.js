import { describe, expect, it } from 'vitest';
import { DRAFT_INPUT_SCHEMA, normalizeDraftInput } from './draftContract.js';
import { createDraftCommunityAppealTool } from '../agent/draftCommunityAppeal.js';

const id = 'abcdef0123456789abcdef01';
const input = { reelId: id, title: 'Review request', body: 'Please review this simulated event.' };

describe('draft contract boundary', () => {
  it('declares exactly schema D and a mutating local-draft tool', () => {
    const schema = {
      type: 'object', properties: {
        reelId: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
        title: { type: 'string', minLength: 1, maxLength: 120 },
        body: { type: 'string', minLength: 1, maxLength: 4000 },
      }, required: ['reelId', 'title', 'body'], additionalProperties: false,
    };
    expect(DRAFT_INPUT_SCHEMA).toEqual(schema);
    expect(createDraftCommunityAppealTool({})).toMatchObject({
      name: 'draftCommunityAppeal', inputSchema: schema, annotations: { readOnlyHint: false },
    });
  });

  it('normalizes and freezes a detached snapshot using raw Unicode code-point bounds', () => {
    const raw = { reelId: id.toUpperCase(), title: ` ${'😀'.repeat(118)} `, body: '  first\nsecond  ' };
    const snapshot = normalizeDraftInput(raw);
    expect(snapshot).toEqual({ reelId: id, title: '😀'.repeat(118), body: 'first\nsecond' });
    expect(Object.isFrozen(snapshot)).toBe(true);
    raw.title = 'changed';
    expect(snapshot.title).toBe('😀'.repeat(118));
    expect(normalizeDraftInput({ ...input, title: '😀'.repeat(120), body: '😀'.repeat(4000) })).not.toBeNull();
  });

  it('rejects wrong/extra fields, invalid IDs, blanks and raw overlength values without coercion', () => {
    for (const bad of [null, [], {}, { ...input, reelId: 'clip-01' }, { ...input, title: 42 },
      { ...input, body: null }, { ...input, title: ' \n ' }, { ...input, body: '\t' },
      { ...input, title: ` ${'x'.repeat(120)}` }, { ...input, body: '😀'.repeat(4001) },
      { ...input, approved: true }, { ...input, ownerUid: 'other' },
      { ...input, verifiedData: {} }, { ...input, [Symbol('extra')]: true }]) {
      expect(normalizeDraftInput(bad)).toBeNull();
    }
  });
});

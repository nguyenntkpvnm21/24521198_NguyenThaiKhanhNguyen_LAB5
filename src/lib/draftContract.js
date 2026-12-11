import { hasExactKeys, normalizeReelId } from './hw2ReadContract.js';

export const SIMULATION_LABEL = 'SIMULATED DATA - coursework only';
export const DRAFT_INPUT_SCHEMA = {
  type: 'object',
  properties: {
    reelId: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
    title: { type: 'string', minLength: 1, maxLength: 120 },
    body: { type: 'string', minLength: 1, maxLength: 4000 },
  },
  required: ['reelId', 'title', 'body'],
  additionalProperties: false,
};

export function normalizeDraftInput(input) {
  if (!hasExactKeys(input, ['reelId', 'title', 'body'])) return null;
  const { title, body } = input;
  const reelId = normalizeReelId(input.reelId);
  if (!reelId || typeof title !== 'string' || typeof body !== 'string'
    || [...title].length > 120 || [...body].length > 4000) return null;
  const snapshot = { reelId, title: title.trim(), body: body.trim() };
  return snapshot.title && snapshot.body ? Object.freeze(snapshot) : null;
}

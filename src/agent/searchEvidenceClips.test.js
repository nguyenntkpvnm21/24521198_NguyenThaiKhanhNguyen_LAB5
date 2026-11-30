import { describe, expect, it } from 'vitest';
import { createSearchEvidenceClipsTool } from './searchEvidenceClips.js';

const makeClip = (id, title, tag = 'player-a') => ({
  _id: id,
  title,
  tag,
  stage: 'practice',
  fps: 240,
  verticalRecoilDeg: 1.2,
  syncOffsetMs: 4,
});

const CLIPS = [
  makeClip('c1', 'Alpha handcam', 'player-a'),
  makeClip('c2', 'Beta handcam', 'player-b'),
  makeClip('c3', 'Alpha telemetry', 'player-b'),
];

describe('searchEvidenceClips tool', () => {
  it('is a read-only tool with an object input schema', () => {
    const tool = createSearchEvidenceClipsTool(() => CLIPS);
    expect(tool.name).toBe('searchEvidenceClips');
    expect(tool.annotations.readOnlyHint).toBe(true);
    expect(tool.inputSchema.type).toBe('object');
    expect(typeof tool.execute).toBe('function');
  });

  it('matches the query against titles, ignoring case', async () => {
    const tool = createSearchEvidenceClipsTool(() => CLIPS);
    const { clips } = await tool.execute({ query: 'ALPHA' });
    expect(clips.map((clip) => clip._id)).toEqual(['c1', 'c3']);
  });

  it('filters by tag, ignoring case', async () => {
    const tool = createSearchEvidenceClipsTool(() => CLIPS);
    const { clips } = await tool.execute({ tag: 'PLAYER-B' });
    expect(clips.map((clip) => clip._id)).toEqual(['c2', 'c3']);
  });

  it('combines query and tag', async () => {
    const tool = createSearchEvidenceClipsTool(() => CLIPS);
    const { clips } = await tool.execute({ query: 'alpha', tag: 'player-b' });
    expect(clips.map((clip) => clip._id)).toEqual(['c3']);
  });

  it('returns at most 10 clips and only summary fields', async () => {
    const many = Array.from({ length: 15 }, (_, i) => makeClip(`m${i}`, `Clip ${i}`));
    const tool = createSearchEvidenceClipsTool(() => many);
    const { clips } = await tool.execute({});
    expect(clips).toHaveLength(10);
    expect(Object.keys(clips[0])).toEqual(['_id', 'title', 'tag', 'stage']);
  });

  it('reads the latest clips each time it runs', async () => {
    let current = CLIPS;
    const tool = createSearchEvidenceClipsTool(() => current);
    current = [makeClip('z1', 'Zeta handcam')];
    const { clips } = await tool.execute({});
    expect(clips.map((clip) => clip._id)).toEqual(['z1']);
  });

  it('rejects non-string input', async () => {
    const tool = createSearchEvidenceClipsTool(() => CLIPS);
    await expect(tool.execute({ query: 42 })).rejects.toThrow('must be strings');
    await expect(tool.execute({ tag: {} })).rejects.toThrow('must be strings');
  });
});
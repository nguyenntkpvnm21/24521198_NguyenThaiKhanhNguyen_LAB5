// @vitest-environment node
import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';
import EvidenceReel from '../models/EvidenceReel.js';
import { toTimelineDto } from './timelineDto.js';

const reelId = '507f1f77bcf86cd799439011';
const start = '2026-01-01T12:00:00.000Z';
const end = '2026-01-01T12:00:10.000Z';
const invalidData = {
  status: 'error',
  error: { code: 'INTERNAL_ERROR', message: 'Invalid stored timeline data' },
};

function makeTimeline(overrides = {}) {
  return {
    banAt: new Date('2026-01-01T12:00:05.000Z'),
    handcamStartAt: new Date(start),
    handcamEndAt: new Date(end),
    ...overrides,
  };
}

function makeReel(overrides = {}) {
  return { _id: reelId, simulatedTimeline: makeTimeline(), ...overrides };
}

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const item of Object.values(value)) deepFreeze(item);
  }
  return value;
}

function expectOk(reel) {
  const result = toTimelineDto(reel);
  expect(result).toMatchObject({ status: 'ok', data: { reelId } });
  return result.data;
}

describe('toTimelineDto', () => {
  it('returns exactly the allowlisted DTO with normalized ID and trusted simulation labels', () => {
    const reel = deepFreeze(makeReel({
      _id: reelId.toUpperCase(),
      title: 'Sample reel',
      fps: 60,
      endorsements: 9,
      privateNote: 'not for output',
      simulated: false,
      simulationLabel: 'caller-supplied label',
    }));
    expect(toTimelineDto(reel)).toEqual({
      status: 'ok',
      data: {
        reelId,
        simulated: true,
        simulationLabel: 'SIMULATED DATA - coursework only',
        banAt: '2026-01-01T12:00:05.000Z',
        handcamStartAt: start,
        handcamEndAt: end,
        deltaFromStartMs: 5000,
        relation: 'WITHIN_HANDCAM',
      },
    });
  });

  it.each([
    ['2026-01-01T11:59:59.000Z', 'BEFORE_HANDCAM', -1000],
    ['2026-01-01T12:00:05.000Z', 'WITHIN_HANDCAM', 5000],
    ['2026-01-01T12:00:11.000Z', 'AFTER_HANDCAM', 11000],
    [start, 'WITHIN_HANDCAM', 0],
    [end, 'WITHIN_HANDCAM', 10000],
  ])('classifies banAt %s as %s with delta %s', (banAt, relation, deltaFromStartMs) => {
    const data = expectOk(makeReel({
      simulatedTimeline: makeTimeline({ banAt: new Date(banAt) }),
    }));
    expect(data).toMatchObject({ banAt, relation, deltaFromStartMs });
  });

  it('accepts a zero-length interval with the ban exactly on both boundaries', () => {
    const data = expectOk(makeReel({
      simulatedTimeline: makeTimeline({ banAt: new Date(start), handcamEndAt: new Date(start) }),
    }));
    expect(data).toMatchObject({
      handcamStartAt: start,
      handcamEndAt: start,
      deltaFromStartMs: 0,
      relation: 'WITHIN_HANDCAM',
    });
  });

  it('serializes dates created from an offset timezone as ISO UTC', () => {
    const data = expectOk(makeReel({
      simulatedTimeline: {
        banAt: new Date('2026-01-01T19:00:05+07:00'),
        handcamStartAt: new Date('2026-01-01T19:00:00+07:00'),
        handcamEndAt: new Date('2026-01-01T19:00:10+07:00'),
      },
    }));
    expect(data).toMatchObject({
      banAt: '2026-01-01T12:00:05.000Z',
      handcamStartAt: start,
      handcamEndAt: end,
      deltaFromStartMs: 5000,
    });
  });

  it('supports actual ObjectIds and Date subdocuments from Mongoose without connecting', () => {
    const reel = new EvidenceReel({
      _id: new Types.ObjectId(reelId),
      title: 'Sample reel',
      videoUrl: '/sample.mp4',
      verticalRecoilDeg: 12.4,
      simulatedTimeline: makeTimeline(),
    });
    expect(expectOk(reel)).toMatchObject({ reelId, relation: 'WITHIN_HANDCAM' });
  });

  it.each([undefined, null])('returns DATA_UNAVAILABLE for a missing timeline (%s)', (value) => {
    expect(toTimelineDto(makeReel({ simulatedTimeline: value }))).toEqual({
      status: 'error',
      error: { code: 'DATA_UNAVAILABLE', message: 'Simulated timeline data is unavailable' },
    });
  });

  it('rejects a raw timeline missing a required timestamp', () => {
    const timeline = makeTimeline();
    delete timeline.banAt;
    expect(toTimelineDto(makeReel({ simulatedTimeline: timeline }))).toEqual(invalidData);
  });

  it('rejects an invalid raw Date without throwing or leaking its input', () => {
    expect(toTimelineDto(makeReel({
      privateNote: 'sensitive internal note',
      simulatedTimeline: makeTimeline({ banAt: new Date(Number.NaN) }),
    }))).toEqual(invalidData);
  });

  it('rejects an uncast raw timestamp instead of implicitly coercing it to a Date', () => {
    expect(toTimelineDto(makeReel({
      simulatedTimeline: makeTimeline({ handcamEndAt: null }),
    }))).toEqual(invalidData);
  });

  it('rejects a malformed timeline container rather than treating it as unavailable', () => {
    expect(toTimelineDto(makeReel({ simulatedTimeline: [] }))).toEqual(invalidData);
  });

  it('rejects a reversed raw interval that has not passed through model validation', () => {
    expect(toTimelineDto(makeReel({
      simulatedTimeline: makeTimeline({ handcamStartAt: new Date(end), handcamEndAt: new Date(start) }),
    }))).toEqual(invalidData);
  });

  it('rejects an invalid record or client clip identity using the existing safe-error convention', () => {
    expect(toTimelineDto(null)).toEqual(invalidData);
    expect(toTimelineDto(makeReel({ _id: 'clip-01' }))).toEqual(invalidData);
  });

  it('leaves deep-frozen input and Date values unchanged across repeat calls', () => {
    const reel = deepFreeze(makeReel());
    const before = structuredClone(reel);
    const result = toTimelineDto(reel);
    expect(result).toMatchObject({ status: 'ok', data: { relation: 'WITHIN_HANDCAM' } });
    expect(toTimelineDto(reel)).toEqual(result);
    expect(reel).toEqual(before);
  });
});

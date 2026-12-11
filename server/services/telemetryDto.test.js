// @vitest-environment node
import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';
import EvidenceReel from '../models/EvidenceReel.js';
import { toTelemetryDto } from './telemetryDto.js';

const reelId = '507f1f77bcf86cd799439011';
const simulationLabel = 'SIMULATED DATA - coursework only';
const invalidData = {
  status: 'error',
  error: { code: 'INTERNAL_ERROR', message: 'Invalid stored telemetry data' },
};

function makeReel(overrides = {}) {
  return {
    _id: reelId,
    fps: 60,
    verticalRecoilDeg: 12.4,
    syncOffsetMs: -4,
    ...overrides,
  };
}

function samplesFor(values) {
  return values.map((fps, index) => ({ timestampMs: index * 1000, fps }));
}

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const item of Object.values(value)) deepFreeze(item);
  }
  return value;
}

function expectOk(reel) {
  const result = toTelemetryDto(reel);
  expect(result).toMatchObject({ status: 'ok', data: { reelId } });
  return result.data;
}

describe('toTelemetryDto projection and identity', () => {
  it('returns exactly the contract envelope, scalar fields, simulation label, and statistics', () => {
    const reel = deepFreeze(makeReel({
      _id: reelId.toUpperCase(),
      fpsSamples: samplesFor([60, 59, 58]),
      title: 'Sample reel',
      videoUrl: '/videos/sample.mp4',
      endorsements: 27,
      simulatedTimeline: { banAt: 'fictional' },
      privateNote: 'not for the DTO',
      simulationLabel: 'caller-controlled label',
      simulated: false,
    }));
    expect(toTelemetryDto(reel)).toEqual({
      status: 'ok',
      data: {
        reelId,
        simulated: true,
        simulationLabel,
        fps: 60,
        verticalRecoilDeg: 12.4,
        syncOffsetMs: -4,
        fpsStatus: 'NOMINAL',
        sampleCount: 3,
        stability: {
          available: true,
          minFps: 58,
          maxFps: 60,
          meanFps: 59,
          rangeFps: 2,
        },
      },
    });
  });

  it('normalizes an actual MongoDB ObjectId', () => {
    const data = expectOk(makeReel({ _id: new Types.ObjectId(reelId) }));
    expect(data.reelId).toBe(reelId);
  });

  it('accepts a valid Mongoose reel document without connecting or serializing unrelated fields', () => {
    const reel = new EvidenceReel({
      _id: new Types.ObjectId(reelId),
      title: 'Sample reel',
      videoUrl: '/sample.mp4',
      verticalRecoilDeg: 12.4,
      fpsSamples: samplesFor([60, 59, 58]),
    });
    const data = expectOk(reel);
    expect(data).toMatchObject({ fps: 60, syncOffsetMs: 0, sampleCount: 3 });
    expect(data).not.toHaveProperty('title');
    expect(data).not.toHaveProperty('_id');
    expect(data).not.toHaveProperty('fpsSamples');
  });

  it('does not enumerate unrelated properties or invoke document serialization hooks', () => {
    const reel = makeReel();
    Object.defineProperty(reel, 'privateValue', {
      enumerable: true,
      get() { throw new Error('Private property must not be read'); },
    });
    reel.toJSON = () => { throw new Error('Do not serialize the full document'); };
    reel.toObject = () => { throw new Error('Do not copy the full document'); };
    expectOk(reel);
  });

  it.each([
    ['missing', undefined],
    ['client clip ID', 'clip-01'],
    ['short hex', 'abc'],
    ['invalid hex', 'z'.repeat(24)],
    ['whitespace-padded ID', ` ${reelId} `],
    ['number', 123],
    ['null', null],
    ['arbitrary object', { toString: () => reelId }],
  ])('rejects a %s identifier with the safe stored-data error', (_label, _id) => {
    expect(toTelemetryDto(makeReel({ _id }))).toEqual(invalidData);
  });

  it.each([null, undefined, [], 'reel', 42])('rejects an invalid record %s', (reel) => {
    expect(toTelemetryDto(reel)).toEqual(invalidData);
  });
});

describe('toTelemetryDto scalar telemetry', () => {
  it.each([
    [60, 'NOMINAL'],
    [59.4, 'NOMINAL'],
    [59.39, 'MARGINAL'],
    [55, 'MARGINAL'],
    [54.99, 'DESYNC'],
    [0, 'DESYNC'],
  ])('classifies scalar fps %s as %s', (fps, fpsStatus) => {
    const data = expectOk(makeReel({ fps, fpsSamples: samplesFor([60, 60]) }));
    expect(data.fps).toBe(fps);
    expect(data.fpsStatus).toBe(fpsStatus);
    expect(data.stability).toMatchObject({ available: true, meanFps: 60 });
  });

  it('preserves signed finite recoil and sync offset values', () => {
    const data = expectOk(makeReel({ verticalRecoilDeg: -12.4, syncOffsetMs: -8.5 }));
    expect(data.verticalRecoilDeg).toBe(-12.4);
    expect(data.syncOffsetMs).toBe(-8.5);
  });

  it('uses zero for a legacy missing syncOffsetMs without modifying the input', () => {
    const reel = makeReel();
    delete reel.syncOffsetMs;
    deepFreeze(reel);
    expect(expectOk(reel).syncOffsetMs).toBe(0);
    expect(reel).not.toHaveProperty('syncOffsetMs');
  });

  it('also treats an undefined syncOffsetMs as missing', () => {
    expect(expectOk(makeReel({ syncOffsetMs: undefined })).syncOffsetMs).toBe(0);
  });

  for (const field of ['fps', 'verticalRecoilDeg', 'syncOffsetMs']) {
    it.each([
      ['NaN', Number.NaN],
      ['positive infinity', Number.POSITIVE_INFINITY],
      ['negative infinity', Number.NEGATIVE_INFINITY],
      ['numeric string', '60'],
      ['null', null],
      ['boolean', false],
    ])(`rejects scalar ${field} containing %s`, (_label, value) => {
      expect(toTelemetryDto(makeReel({ [field]: value }))).toEqual(invalidData);
    });
  }

  it.each(['fps', 'verticalRecoilDeg'])('requires scalar %s', (field) => {
    const reel = makeReel();
    delete reel[field];
    expect(toTelemetryDto(reel)).toEqual(invalidData);
  });

  it('rejects negative scalar FPS even when samples are valid', () => {
    expect(toTelemetryDto(makeReel({ fps: -1, fpsSamples: samplesFor([60, 59]) })))
      .toEqual(invalidData);
  });
});

describe('toTelemetryDto FPS sample statistics', () => {
  it.each([
    ['omitted', undefined, 0],
    ['empty', [], 0],
    ['one sample', [{ timestampMs: 0, fps: 59 }], 1],
  ])('returns insufficient data for an %s series', (_label, fpsSamples, sampleCount) => {
    const data = expectOk(deepFreeze(makeReel({ fpsSamples })));
    expect(data.sampleCount).toBe(sampleCount);
    expect(data.stability).toEqual({ available: false, reason: 'INSUFFICIENT_SAMPLES' });
    expect(data.fps).toBe(60);
  });

  it('accepts a completely omitted sample property without manufacturing a scalar sample', () => {
    const data = expectOk(deepFreeze(makeReel()));
    expect(data.sampleCount).toBe(0);
    expect(data.stability).toEqual({ available: false, reason: 'INSUFFICIENT_SAMPLES' });
  });

  it('computes the two-sample branch with zero FPS and fractional timestamps', () => {
    const data = expectOk(deepFreeze(makeReel({
      fpsSamples: [{ timestampMs: 0, fps: 0 }, { timestampMs: 0.5, fps: 60 }],
    })));
    expect(data.sampleCount).toBe(2);
    expect(data.stability).toEqual({
      available: true, minFps: 0, maxFps: 60, meanFps: 30, rangeFps: 60,
    });
  });

  it('uses every sample from the unsorted contract reference case without mutating frozen input', () => {
    const reel = deepFreeze(makeReel({
      fps: 59.8,
      fpsSamples: [
        { timestampMs: 1000, fps: 60 },
        { timestampMs: 0, fps: 54 },
        { timestampMs: 500, fps: 57 },
      ],
    }));
    const before = structuredClone(reel);
    const first = toTelemetryDto(reel);
    expect(first).toMatchObject({
      status: 'ok',
      data: {
        fps: 59.8,
        sampleCount: 3,
        stability: { available: true, minFps: 54, maxFps: 60, meanFps: 57, rangeFps: 6 },
      },
    });
    expect(toTelemetryDto(reel)).toEqual(first);
    expect(reel).toEqual(before);
  });

  it('is an unweighted arithmetic mean, independent of timestamp spacing', () => {
    const values = [60, 59, 58];
    const regular = expectOk(makeReel({ fpsSamples: samplesFor(values) }));
    const irregular = expectOk(makeReel({
      fpsSamples: values.map((fps, index) => ({ timestampMs: [0, 1, 100000][index], fps })),
    }));
    expect(irregular.stability).toEqual(regular.stability);
    expect(irregular.stability.meanFps).toBe(59);
  });

  it.each([0, 60, Number.MAX_VALUE, Number.MIN_VALUE])(
    'keeps a constant stored series at %s with zero range',
    (fps) => {
      const data = expectOk(makeReel({ fpsSamples: samplesFor([fps, fps]) }));
      expect(data.stability).toEqual({
        available: true, minFps: fps, maxFps: fps, meanFps: fps, rangeFps: 0,
      });
    },
  );

  it('avoids overflowing the intermediate sum of large finite FPS values', () => {
    const data = expectOk(makeReel({ fpsSamples: samplesFor([1e308, 1e308]) }));
    expect(data.stability.meanFps).toBe(1e308);
    expect(Number.isFinite(data.stability.meanFps)).toBe(true);
  });

  it('handles a large finite range without overflowing the mean', () => {
    const data = expectOk(makeReel({ fpsSamples: samplesFor([0, Number.MAX_VALUE]) }));
    expect(data.stability).toEqual({
      available: true,
      minFps: 0,
      maxFps: Number.MAX_VALUE,
      meanFps: Number.MAX_VALUE / 2,
      rangeFps: Number.MAX_VALUE,
    });
  });

  it('does not round the service mean for display', () => {
    const data = expectOk(makeReel({ fpsSamples: samplesFor([58, 59, 59]) }));
    expect(data.stability.meanFps).toBeCloseTo(176 / 3, 12);
    expect(data.stability.meanFps).not.toBe(58.7);
  });
});

describe('toTelemetryDto corrupt sample data', () => {
  it.each([
    ['null', null],
    ['an object', { timestampMs: 0, fps: 60 }],
    ['a string', 'samples'],
    ['a number', 60],
  ])('rejects %s instead of treating it as a missing series', (_label, fpsSamples) => {
    expect(toTelemetryDto(makeReel({ fpsSamples }))).toEqual(invalidData);
  });

  for (const field of ['timestampMs', 'fps']) {
    it.each([
      ['NaN', Number.NaN],
      ['positive infinity', Number.POSITIVE_INFINITY],
      ['negative infinity', Number.NEGATIVE_INFINITY],
      ['negative number', -1],
      ['numeric string', '60'],
      ['null', null],
      ['missing value', undefined],
      ['boolean', true],
    ])(`rejects sample ${field} containing %s without keeping a partial result`, (_label, value) => {
      const reel = deepFreeze(makeReel({
        fpsSamples: [
          { timestampMs: 0, fps: 60 },
          { timestampMs: 1, fps: 59 },
          { timestampMs: 2, fps: 58, [field]: value },
        ],
      }));
      expect(toTelemetryDto(reel)).toEqual(invalidData);
    });
  }

  it.each([null, undefined, 60, 'sample', [], {}])(
    'rejects malformed entry %s without dropping it',
    (sample) => {
      expect(toTelemetryDto(deepFreeze(makeReel({
        fpsSamples: [{ timestampMs: 0, fps: 60 }, sample, { timestampMs: 2, fps: 58 }],
      })))).toEqual(invalidData);
    },
  );

  it('rejects a frozen sparse array containing two otherwise valid samples', () => {
    const fpsSamples = new Array(3);
    fpsSamples[0] = { timestampMs: 0, fps: 60 };
    fpsSamples[2] = { timestampMs: 2, fps: 58 };
    expect(toTelemetryDto(deepFreeze(makeReel({ fpsSamples })))).toEqual(invalidData);
  });

  it.each([0, 0.5])('rejects duplicate timestamp %s without deduplicating', (timestampMs) => {
    const reel = deepFreeze(makeReel({
      fpsSamples: [{ timestampMs, fps: 60 }, { timestampMs, fps: 59 }],
    }));
    expect(toTelemetryDto(reel)).toEqual(invalidData);
  });

  it('does not expose corrupt raw data in an error result', () => {
    const result = toTelemetryDto(makeReel({
      privateNote: 'sensitive internal note',
      fpsSamples: [{ timestampMs: 0, fps: 'sensitive invalid value' }],
    }));
    expect(result).toEqual(invalidData);
    expect(JSON.stringify(result)).not.toContain('sensitive');
  });
});

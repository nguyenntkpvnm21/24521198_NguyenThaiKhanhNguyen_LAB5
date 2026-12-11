// @vitest-environment node
import { describe, expect, it } from 'vitest';
import EvidenceReel from './EvidenceReel.js';

function makeReel(overrides = {}) {
  return new EvidenceReel({
    title: 'Sample reel',
    videoUrl: '/videos/sample.mp4',
    verticalRecoilDeg: 12.4,
    ...overrides,
  });
}

function expectInvalid(reel, path) {
  const error = reel.validateSync();
  expect(error).toBeDefined();
  expect(error.name).toBe('ValidationError');
  expect(
    Object.keys(error.errors).some(
      (key) => key === path || key.startsWith(`${path}.`),
    ),
  ).toBe(true);
  return error;
}

const timeline = {
  banAt: '2026-01-01T12:00:05.000Z',
  handcamStartAt: '2026-01-01T12:00:00.000Z',
  handcamEndAt: '2026-01-01T12:00:10.000Z',
};

describe('EvidenceReel Homework 1 compatibility', () => {
  it('validates a legacy reel without FPS samples', async () => {
    const reel = makeReel();
    await expect(reel.validate()).resolves.toBeUndefined();
    expect(reel.fpsSamples).toBeUndefined();
  });

  it('keeps existing fields, defaults, and title trimming', () => {
    const reel = makeReel({ title: '  Sample reel  ' });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject()).toMatchObject({
      title: 'Sample reel',
      videoUrl: '/videos/sample.mp4',
      fps: 60,
      verticalRecoilDeg: 12.4,
      syncOffsetMs: 0,
      endorsements: 0,
    });
  });

  it('preserves explicitly supplied scalar telemetry and endorsements', () => {
    const reel = makeReel({ fps: 59.8, syncOffsetMs: -4, endorsements: 7 });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject()).toMatchObject({
      fps: 59.8,
      verticalRecoilDeg: 12.4,
      syncOffsetMs: -4,
      endorsements: 7,
    });
  });

  it.each(['title', 'videoUrl', 'verticalRecoilDeg'])(
    'still requires %s',
    (field) => {
      expectInvalid(makeReel({ [field]: undefined }), field);
    },
  );

  it('still rejects negative endorsements', () => {
    expectInvalid(makeReel({ endorsements: -1 }), 'endorsements');
  });

  it('preserves timestamps and the existing reel ordering index', () => {
    expect(EvidenceReel.schema.options.timestamps).toBe(true);
    expect(EvidenceReel.schema.indexes()).toContainEqual([
      { createdAt: -1, endorsements: -1 },
      expect.any(Object),
    ]);
  });
});

describe('EvidenceReel fpsSamples', () => {
  it('retains the supplied samples and their exact shape without changing scalar fps', async () => {
    const samples = [
      { timestampMs: 1000, fps: 60 },
      { timestampMs: 0, fps: 54 },
      { timestampMs: 500.5, fps: 57 },
    ];
    const before = structuredClone(samples);
    const reel = makeReel({ fps: 59.8, fpsSamples: samples });
    await expect(reel.validate()).resolves.toBeUndefined();
    expect(reel.toObject().fpsSamples).toEqual(before);
    expect(reel.fps).toBe(59.8);
    expect(samples).toEqual(before);
  });

  it('accepts an explicit empty series without manufacturing samples', () => {
    const reel = makeReel({ fpsSamples: [] });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject().fpsSamples).toEqual([]);
  });

  it('accepts a single sample at timestamp zero with zero fps', () => {
    const samples = [{ timestampMs: 0, fps: 0 }];
    const reel = makeReel({ fpsSamples: samples });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject().fpsSamples).toEqual(samples);
  });

  it('accepts equal FPS values at distinct timestamps', () => {
    const samples = [
      { timestampMs: 0, fps: 60 },
      { timestampMs: 10.5, fps: 60 },
    ];
    const reel = makeReel({ fpsSamples: samples });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject().fpsSamples).toEqual(samples);
  });

  for (const field of ['timestampMs', 'fps']) {
    it.each([
      ['NaN', Number.NaN],
      ['positive infinity', Number.POSITIVE_INFINITY],
      ['negative infinity', Number.NEGATIVE_INFINITY],
      ['a negative number', -1],
      ['a numeric string', '60'],
      ['null', null],
      ['a missing value', undefined],
      ['a boolean', true],
    ])(`rejects ${field} containing %s`, (_label, value) => {
      expectInvalid(
        makeReel({ fpsSamples: [{ timestampMs: 0, fps: 60, [field]: value }] }),
        'fpsSamples',
      );
    });
  }

  it.each([
    ['null', null],
    ['an object', { timestampMs: 0, fps: 60 }],
    ['a string', 'samples'],
    ['a number', 60],
  ])('rejects %s as the sample container', (_label, value) => {
    expectInvalid(makeReel({ fpsSamples: value }), 'fpsSamples');
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a number', 60],
    ['a string', 'sample'],
    ['an array', [0, 60]],
    ['an empty object', {}],
  ])('rejects %s as an element instead of dropping it', (_label, value) => {
    expectInvalid(
      makeReel({
        fpsSamples: [
          { timestampMs: 0, fps: 60 },
          value,
          { timestampMs: 2, fps: 58 },
        ],
      }),
      'fpsSamples',
    );
  });

  it('rejects a sparse series rather than silently skipping the hole', () => {
    const samples = new Array(3);
    samples[0] = { timestampMs: 0, fps: 60 };
    samples[2] = { timestampMs: 2, fps: 58 };
    expectInvalid(makeReel({ fpsSamples: samples }), 'fpsSamples');
  });

  it.each([0, 0.5])('rejects repeated timestamp %s even when FPS values differ', (timestampMs) => {
    expectInvalid(
      makeReel({
        fpsSamples: [
          { timestampMs, fps: 60 },
          { timestampMs, fps: 54 },
        ],
      }),
      'fpsSamples',
    );
  });

  it('validates duplicates introduced after document creation', () => {
    const reel = makeReel({
      fpsSamples: [
        { timestampMs: 0, fps: 60 },
        { timestampMs: 1, fps: 58 },
      ],
    });
    expect(reel.fpsSamples).toHaveLength(2);
    reel.fpsSamples[1].timestampMs = 0;
    expectInvalid(reel, 'fpsSamples');
  });
});

describe('EvidenceReel simulatedTimeline', () => {
  it('defaults to null on a legacy reel', () => {
    const reel = makeReel();
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.simulatedTimeline).toBeNull();
  });

  it('accepts explicit null', () => {
    const reel = makeReel({ simulatedTimeline: null });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.simulatedTimeline).toBeNull();
  });

  it('retains all three valid timestamps as dates without extra fields', async () => {
    const reel = makeReel({ simulatedTimeline: timeline });
    await expect(reel.validate()).resolves.toBeUndefined();
    expect(reel.toObject().simulatedTimeline).toEqual({
      banAt: new Date(timeline.banAt),
      handcamStartAt: new Date(timeline.handcamStartAt),
      handcamEndAt: new Date(timeline.handcamEndAt),
    });
  });

  for (const field of ['banAt', 'handcamStartAt', 'handcamEndAt']) {
    it.each([
      ['a missing value', undefined],
      ['null', null],
      ['an invalid string', 'not-a-date'],
      ['an invalid Date', new Date(Number.NaN)],
      ['infinity', Number.POSITIVE_INFINITY],
    ])(`rejects ${field} containing %s`, (_label, value) => {
      expectInvalid(
        makeReel({ simulatedTimeline: { ...timeline, [field]: value } }),
        `simulatedTimeline.${field}`,
      );
    });
  }

  it('rejects an empty timeline with all required dates missing', () => {
    const error = expectInvalid(makeReel({ simulatedTimeline: {} }), 'simulatedTimeline');
    expect(Object.keys(error.errors)).toEqual(
      expect.arrayContaining([
        'simulatedTimeline.banAt',
        'simulatedTimeline.handcamStartAt',
        'simulatedTimeline.handcamEndAt',
      ]),
    );
  });

  it('rejects handcamStartAt after handcamEndAt', () => {
    expectInvalid(
      makeReel({
        simulatedTimeline: {
          ...timeline,
          handcamStartAt: timeline.handcamEndAt,
          handcamEndAt: timeline.handcamStartAt,
        },
      }),
      'simulatedTimeline',
    );
  });

  it('accepts equal handcam start and end timestamps', () => {
    const reel = makeReel({
      simulatedTimeline: { ...timeline, handcamEndAt: timeline.handcamStartAt },
    });
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.toObject().simulatedTimeline).toMatchObject({
      handcamStartAt: new Date(timeline.handcamStartAt),
      handcamEndAt: new Date(timeline.handcamStartAt),
    });
  });

  it.each(['2026-01-01T11:59:00.000Z', '2026-01-01T12:01:00.000Z'])(
    'does not require simulated banAt %s to fall inside the handcam interval',
    (banAt) => {
      const reel = makeReel({ simulatedTimeline: { ...timeline, banAt } });
      expect(reel.validateSync()).toBeUndefined();
      expect(reel.toObject().simulatedTimeline).toMatchObject({ banAt: new Date(banAt) });
    },
  );
});

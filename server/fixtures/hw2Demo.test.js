// @vitest-environment node
import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { planHw2Fixture, updateHw2Fixture } from './hw2Demo.js';
import { parseFixtureArgs } from '../applyHw2Fixture.js';
import { toTelemetryDto } from '../services/telemetryDto.js';
import { toTimelineDto } from '../services/timelineDto.js';

const id = 'abcdef0123456789abcdef01';
const sample = () => ({
  _id: new Types.ObjectId(id), title: 'Sample reel 1', videoUrl: '/videos/sample-1.mp4',
  fps: 59.6, verticalRecoilDeg: 12.4, syncOffsetMs: -2, endorsements: 7,
  createdAt: new Date('2026-01-01T00:00:00.000Z'), updatedAt: new Date('2026-01-02T00:00:00.000Z'), __v: 0,
});
function setup() {
  let reel = sample();
  const signatures = [{ reelId: id, voterHash: 'preserve' }];
  const chat = [{ text: 'preserve' }];
  const model = {
    find: vi.fn(() => ({ limit: vi.fn(() => ({ lean: async () => [reel] })) })),
    updateOne: vi.fn(async (_filter, update) => {
      reel = { ...reel, ...structuredClone(update.$set) };
      return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
    }),
    findById: vi.fn(() => ({ lean: async () => reel })),
  };
  return { model, signatures, chat, read: () => reel };
}

describe('safe additive HW2 fixture updater', () => {
  it('plans fixed, labelled, valid oscillating samples and a UTC WITHIN_HANDCAM timeline without mutating input', () => {
    const reel = Object.freeze(sample());
    const plan = planHw2Fixture(reel);
    expect(plan).toMatchObject({ reelId: id, simulated: true, simulationLabel: 'SIMULATED DATA - coursework only', fields: ['fpsSamples', 'simulatedTimeline'] });
    expect(plan.after.fpsSamples).toEqual([
      { timestampMs: 0, fps: 60 }, { timestampMs: 500, fps: 59 }, { timestampMs: 1000, fps: 58 },
    ]);
    const result = { ...reel, ...plan.after };
    expect(toTelemetryDto(result).data).toMatchObject({
      fps: 59.6, sampleCount: 3, stability: { available: true, minFps: 58, maxFps: 60, meanFps: 59, rangeFps: 2 },
    });
    expect(toTimelineDto(result).data).toMatchObject({
      banAt: '2026-01-01T12:00:05.000Z', handcamStartAt: '2026-01-01T12:00:00.000Z',
      handcamEndAt: '2026-01-01T12:00:10.000Z', deltaFromStartMs: 5000, relation: 'WITHIN_HANDCAM',
    });
    expect(plan.reviewToken).toMatch(/^[0-9a-f]{64}$/);
    expect(reel.fpsSamples).toBeUndefined();
    expect(planHw2Fixture(reel)).toEqual(plan);
  });

  it('dry-runs the exact normalized ID without any write', async () => {
    const { model } = setup();
    const result = await updateHw2Fixture({ model, reelId: id.toUpperCase() });
    expect(result).toMatchObject({ status: 'dry-run', plan: { reelId: id, fields: ['fpsSamples', 'simulatedTimeline'] }, protectedBefore: { endorsements: 7 } });
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('applies only the two fixture fields, disables timestamps/upsert, preserves protected data and is a no-op on rerun', async () => {
    const { model, read, signatures, chat } = setup();
    const before = read();
    const dry = await updateHw2Fixture({ model, reelId: id });
    expect(dry?.plan).toBeDefined();
    const result = await updateHw2Fixture({ model, reelId: id, apply: true, reviewToken: dry.plan.reviewToken });
    expect(result.status).toBe('applied');
    const [filter, update, options] = model.updateOne.mock.calls[0];
    expect(filter).toMatchObject({ _id: id, title: before.title, videoUrl: before.videoUrl, fpsSamples: { $exists: false }, simulatedTimeline: { $exists: false } });
    expect(Object.keys(update)).toEqual(['$set']);
    expect(Object.keys(update.$set)).toEqual(['fpsSamples', 'simulatedTimeline']);
    expect(options).toEqual({ runValidators: true, timestamps: false, upsert: false });
    const { fpsSamples, simulatedTimeline, ...protectedAfter } = read();
    expect(protectedAfter).toEqual(before);
    expect(fpsSamples).toHaveLength(3);
    expect(simulatedTimeline.banAt).toBeInstanceOf(Date);
    expect(signatures).toEqual([{ reelId: id, voterHash: 'preserve' }]);
    expect(chat).toEqual([{ text: 'preserve' }]);
    expect((await updateHw2Fixture({ model, reelId: id, apply: true, reviewToken: dry.plan.reviewToken })).status).toBe('unchanged');
    expect(model.updateOne).toHaveBeenCalledTimes(1);
  });

  it('rejects malformed IDs, missing/ambiguous targets, ID mismatches and non-sample targets without writes', async () => {
    const { model } = setup();
    await expect(updateHw2Fixture({ model, reelId: 'clip-01', apply: true })).rejects.toThrow(/ID/);
    expect(model.find).not.toHaveBeenCalled();
    for (const candidates of [[], [sample(), sample()], [{ ...sample(), _id: new Types.ObjectId() }],
      [{ ...sample(), title: 'Unlabelled reel' }], [{ ...sample(), videoUrl: '/real-footage.mp4' }]]) {
      model.find.mockReturnValue({ limit: () => ({ lean: async () => candidates }) });
      await expect(updateHw2Fixture({ model, reelId: id })).rejects.toThrow(/sample|target/i);
    }
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('requires the reviewed dry-run token and refuses a changed plan', async () => {
    const { model, read } = setup();
    const dry = await updateHw2Fixture({ model, reelId: id });
    expect(dry?.plan).toBeDefined();
    await expect(updateHw2Fixture({ model, reelId: id, apply: true })).rejects.toThrow(/dry-run/i);
    read().fpsSamples = [{ timestampMs: 0, fps: 50 }];
    await expect(updateHw2Fixture({ model, reelId: id, apply: true, reviewToken: dry.plan.reviewToken })).rejects.toThrow(/dry-run/i);
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('uses the old fixture in its atomic filter and stops when another writer changes the target', async () => {
    const { model, read } = setup();
    read().fpsSamples = [{ timestampMs: 0, fps: 56 }];
    read().simulatedTimeline = null;
    const dry = await updateHw2Fixture({ model, reelId: id });
    expect(dry?.plan).toBeDefined();
    model.updateOne.mockResolvedValue({ acknowledged: true, matchedCount: 0, modifiedCount: 0 });
    await expect(updateHw2Fixture({ model, reelId: id, apply: true, reviewToken: dry.plan.reviewToken })).rejects.toThrow(/changed/i);
    expect(model.updateOne.mock.calls[0][0]).toMatchObject({ fpsSamples: [{ timestampMs: 0, fps: 56 }], simulatedTimeline: null });
  });

  it('does not try another target or retry after a database error', async () => {
    const { model } = setup();
    const dry = await updateHw2Fixture({ model, reelId: id });
    expect(dry?.plan).toBeDefined();
    model.updateOne.mockRejectedValue(new Error('database failure'));
    await expect(updateHw2Fixture({ model, reelId: id, apply: true, reviewToken: dry.plan.reviewToken })).rejects.toThrow();
    expect(model.updateOne).toHaveBeenCalledTimes(1);
  });

  it('parses an explicit target and exclusive dry-run/apply modes; rejects unknown or duplicate arguments', () => {
    expect(parseFixtureArgs(['--reel-id', id])).toEqual({ reelId: id, apply: false });
    expect(parseFixtureArgs(['--reel-id', id.toUpperCase(), '--dry-run'])).toEqual({ reelId: id, apply: false });
    expect(parseFixtureArgs(['--reel-id', id, '--apply', '--review-token', 'a'.repeat(64)])).toEqual({ reelId: id, apply: true, reviewToken: 'a'.repeat(64) });
    for (const args of [[], ['--reel-id', 'clip-01'], ['--reel-id', id, '--apply'], ['--reel-id', id, '--apply', '--dry-run'], ['--reel-id', id, '--reset'], ['--reel-id', id, '--reel-id', id]]) {
      expect(() => parseFixtureArgs(args)).toThrow();
    }
  });
});

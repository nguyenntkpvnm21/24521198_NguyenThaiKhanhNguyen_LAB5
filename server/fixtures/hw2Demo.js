import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { Types } from 'mongoose';
import { toTelemetryDto } from '../services/telemetryDto.js';
import { toTimelineDto } from '../services/timelineDto.js';

// Exact fictional sample identity from server/seed.js; never execute that seed.
const sampleIdentity = { title: 'Sample reel 1', videoUrl: '/videos/sample-1.mp4' };
const fields = ['fpsSamples', 'simulatedTimeline'];

export class FixtureError extends Error {
  constructor(code, message) { super(message); this.name = 'FixtureError'; this.code = code; }
}

export function normalizeFixtureId(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value) ? value.toLowerCase() : null;
}

function fixtureData() {
  return {
    fpsSamples: [{ timestampMs: 0, fps: 60 }, { timestampMs: 500, fps: 59 }, { timestampMs: 1000, fps: 58 }],
    simulatedTimeline: {
      banAt: new Date('2026-01-01T12:00:05.000Z'),
      handcamStartAt: new Date('2026-01-01T12:00:00.000Z'),
      handcamEndAt: new Date('2026-01-01T12:00:10.000Z'),
    },
  };
}

function fixtureFields(reel) {
  return Object.fromEntries(fields.filter((key) => Object.hasOwn(reel, key) && reel[key] !== undefined)
    .map((key) => [key, structuredClone(reel[key])]));
}

function protectedSnapshot(reel) {
  const keys = ['title', 'videoUrl', 'fps', 'verticalRecoilDeg', 'syncOffsetMs', 'endorsements', 'createdAt', 'updatedAt', '__v'];
  return { _id: reel._id.toString(), ...Object.fromEntries(keys.filter((key) => Object.hasOwn(reel, key))
    .map((key) => [key, reel[key]])) };
}

export function planHw2Fixture(reel) {
  const id = reel?._id instanceof Types.ObjectId ? reel._id.toHexString() : reel?._id;
  const reelId = normalizeFixtureId(id);
  if (!reelId || reel.title !== sampleIdentity.title || reel.videoUrl !== sampleIdentity.videoUrl) {
    throw new FixtureError('UNSAFE_TARGET', 'Target is not the exact seeded sample');
  }
  const telemetry = toTelemetryDto(reel);
  const timeline = toTimelineDto(reel);
  if (telemetry.status !== 'ok' || (timeline.status !== 'ok' && timeline.error.code !== 'DATA_UNAVAILABLE')) {
    throw new FixtureError('INVALID_TARGET_DATA', 'Sample target has invalid stored data; no fixture write allowed');
  }
  const before = fixtureFields(reel);
  const after = fixtureData();
  const reviewToken = createHash('sha256').update(JSON.stringify({ reelId, ...sampleIdentity, before, after })).digest('hex');
  return {
    reelId, ...sampleIdentity, simulated: true, simulationLabel: 'SIMULATED DATA - coursework only',
    fields: [...fields], before, after, reviewToken, needsUpdate: !isDeepStrictEqual(before, after),
  };
}

export async function updateHw2Fixture({ model, reelId: input, apply = false, reviewToken }) {
  const reelId = normalizeFixtureId(input);
  if (!reelId) throw new FixtureError('INVALID_ID', 'Expected a 24-hex MongoDB reel ID');
  if (apply && (typeof reviewToken !== 'string' || !/^[0-9a-f]{64}$/.test(reviewToken))) {
    throw new FixtureError('DRY_RUN_REQUIRED', 'Apply requires the review token from a successful dry-run');
  }
  const candidates = await model.find(sampleIdentity).limit(2).lean();
  if (candidates.length !== 1 || candidates[0]._id.toString().toLowerCase() !== reelId) {
    throw new FixtureError('UNSAFE_TARGET', 'Expected one unique seeded sample matching the exact target ID');
  }
  const reel = candidates[0];
  const plan = planHw2Fixture(reel);
  const protectedBefore = protectedSnapshot(reel);
  if (!apply) return { status: 'dry-run', plan, protectedBefore };
  if (!plan.needsUpdate) return { status: 'unchanged', plan, protectedBefore, protectedAfter: protectedBefore, modifiedCount: 0 };
  if (reviewToken !== plan.reviewToken) {
    throw new FixtureError('DRY_RUN_REQUIRED', 'Target fixture changed since dry-run; review a new dry-run before applying');
  }

  // Compare the reviewed fixture and identity atomically, while leaving live
  // counters out of the filter and completely out of the update document.
  const filter = { _id: reelId, ...sampleIdentity };
  for (const key of fields) filter[key] = Object.hasOwn(plan.before, key) ? plan.before[key] : { $exists: false };
  const result = await model.updateOne(filter, { $set: plan.after }, { runValidators: true, timestamps: false, upsert: false });
  if (!result.acknowledged || result.matchedCount !== 1) {
    throw new FixtureError('TARGET_CHANGED', 'Target changed before update; stopped without retrying');
  }
  const stored = await model.findById(reelId).lean();
  if (!stored || !isDeepStrictEqual(fixtureFields(stored), plan.after)) {
    throw new FixtureError('VERIFICATION_FAILED', 'Fixture read-back failed; write outcome requires inspection, no retry attempted');
  }
  const protectedAfter = protectedSnapshot(stored);
  return {
    status: 'applied', plan, modifiedCount: result.modifiedCount,
    protectedBefore, protectedAfter, protectedUnchanged: isDeepStrictEqual(protectedBefore, protectedAfter),
  };
}

import { Types } from 'mongoose';

function invalidTimeline() {
  return {
    status: 'error',
    error: { code: 'INTERNAL_ERROR', message: 'Invalid stored timeline data' },
  };
}

export function toTimelineDto(reel) {
  if (reel === null || typeof reel !== 'object' || Array.isArray(reel)) {
    return invalidTimeline();
  }

  const id = reel._id;
  const reelId = id instanceof Types.ObjectId ? id.toHexString() : id;
  if (typeof reelId !== 'string' || !/^[0-9a-fA-F]{24}$/.test(reelId)) {
    return invalidTimeline();
  }

  const timeline = reel.simulatedTimeline;
  if (timeline == null) {
    return {
      status: 'error',
      error: { code: 'DATA_UNAVAILABLE', message: 'Simulated timeline data is unavailable' },
    };
  }
  if (typeof timeline !== 'object' || Array.isArray(timeline)) return invalidTimeline();

  const { banAt, handcamStartAt, handcamEndAt } = timeline;
  if (![banAt, handcamStartAt, handcamEndAt].every(
    (date) => date instanceof Date && Number.isFinite(date.getTime()),
  )) return invalidTimeline();

  const banMs = banAt.getTime();
  const startMs = handcamStartAt.getTime();
  const endMs = handcamEndAt.getTime();
  if (startMs > endMs) return invalidTimeline();

  let relation = 'WITHIN_HANDCAM';
  if (banMs < startMs) relation = 'BEFORE_HANDCAM';
  else if (banMs > endMs) relation = 'AFTER_HANDCAM';

  return {
    status: 'ok',
    data: {
      reelId: reelId.toLowerCase(),
      simulated: true,
      simulationLabel: 'SIMULATED DATA - coursework only',
      banAt: banAt.toISOString(),
      handcamStartAt: handcamStartAt.toISOString(),
      handcamEndAt: handcamEndAt.toISOString(),
      deltaFromStartMs: banMs - startMs,
      relation,
    },
  };
}

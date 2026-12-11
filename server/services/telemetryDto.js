import { Types } from 'mongoose';
import { getFpsStatus } from '../../src/lib/fpsStatus.js';

function invalidTelemetry() {
  return {
    status: 'error',
    error: { code: 'INTERNAL_ERROR', message: 'Invalid stored telemetry data' },
  };
}

function validSamples(samples) {
  if (!Array.isArray(samples)) return false;
  const timestamps = new Set();
  for (let index = 0; index < samples.length; index += 1) {
    if (!Object.hasOwn(samples, index)) return false;
    const sample = samples[index];
    if (
      sample === null || typeof sample !== 'object' || Array.isArray(sample) ||
      !Number.isFinite(sample.timestampMs) || sample.timestampMs < 0 ||
      !Number.isFinite(sample.fps) || sample.fps < 0 ||
      timestamps.has(sample.timestampMs)
    ) return false;
    timestamps.add(sample.timestampMs);
  }
  return true;
}

function summarizeSamples(samples) {
  if (samples.length < 2) {
    return { available: false, reason: 'INSUFFICIENT_SAMPLES' };
  }

  let minFps = samples[0].fps;
  let maxFps = minFps;
  let meanFps = minFps;
  for (let index = 1; index < samples.length; index += 1) {
    const fps = samples[index].fps;
    minFps = Math.min(minFps, fps);
    maxFps = Math.max(maxFps, fps);
    // Non-negative finite samples let this mean avoid an overflowing sum.
    meanFps += (fps - meanFps) / (index + 1);
  }
  return { available: true, minFps, maxFps, meanFps, rangeFps: maxFps - minFps };
}

export function toTelemetryDto(reel) {
  if (reel === null || typeof reel !== 'object' || Array.isArray(reel)) {
    return invalidTelemetry();
  }

  const id = reel._id;
  const reelId = id instanceof Types.ObjectId ? id.toHexString() : id;
  if (typeof reelId !== 'string' || !/^[0-9a-fA-F]{24}$/.test(reelId)) {
    return invalidTelemetry();
  }

  const { fps, verticalRecoilDeg } = reel;
  const syncOffsetMs = reel.syncOffsetMs === undefined ? 0 : reel.syncOffsetMs;
  const samples = reel.fpsSamples === undefined ? [] : reel.fpsSamples;
  if (
    !Number.isFinite(fps) || fps < 0 ||
    !Number.isFinite(verticalRecoilDeg) || !Number.isFinite(syncOffsetMs) ||
    !validSamples(samples)
  ) return invalidTelemetry();

  return {
    status: 'ok',
    data: {
      reelId: reelId.toLowerCase(),
      simulated: true,
      simulationLabel: 'SIMULATED DATA - coursework only',
      fps,
      verticalRecoilDeg,
      syncOffsetMs,
      sampleCount: samples.length,
      stability: summarizeSamples(samples),
      fpsStatus: getFpsStatus(fps),
    },
  };
}

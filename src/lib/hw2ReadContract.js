import { getFpsStatus } from './fpsStatus.js';

export const READ_REEL_SCHEMA = {
  type: 'object',
  properties: { reelId: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' } },
  required: ['reelId'],
  additionalProperties: false,
};

export function hasExactKeys(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Reflect.ownKeys(value).length === keys.length
    && keys.every((key) => Object.hasOwn(value, key));
}

export function normalizeReelId(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value)
    ? value.toLowerCase() : null;
}

const nonNegative = (value) => Number.isFinite(value) && value >= 0;
const simulationKeys = ['reelId', 'simulated', 'simulationLabel'];
const isSimulation = (data, id) => data.reelId === id && data.simulated === true
  && data.simulationLabel === 'SIMULATED DATA - coursework only';

function validTelemetry(data, id) {
  if (!hasExactKeys(data, [...simulationKeys, 'fps', 'verticalRecoilDeg', 'syncOffsetMs', 'sampleCount', 'stability', 'fpsStatus'])
    || !isSimulation(data, id) || !nonNegative(data.fps)
    || !Number.isFinite(data.verticalRecoilDeg) || !Number.isFinite(data.syncOffsetMs)
    || data.fpsStatus !== getFpsStatus(data.fps)
    || !Number.isSafeInteger(data.sampleCount) || data.sampleCount < 0) return false;

  const stats = data.stability;
  if (data.sampleCount < 2) {
    return hasExactKeys(stats, ['available', 'reason']) && stats.available === false
      && stats.reason === 'INSUFFICIENT_SAMPLES';
  }
  if (!hasExactKeys(stats, ['available', 'minFps', 'maxFps', 'meanFps', 'rangeFps'])
    || stats.available !== true
    || !['minFps', 'maxFps', 'meanFps', 'rangeFps'].every((key) => nonNegative(stats[key]))
    || stats.minFps > stats.meanFps || stats.meanFps > stats.maxFps) return false;

  // Check the DTO invariant, without recomputing persisted sample statistics.
  const range = stats.maxFps - stats.minFps;
  const tolerance = Number.EPSILON * 8 * Math.max(1, range, stats.rangeFps);
  return Math.abs(stats.rangeFps - range) <= tolerance;
}

function isoTime(value) {
  if (typeof value !== 'string') return NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value ? time : NaN;
}

function validTimeline(data, id) {
  if (!hasExactKeys(data, [...simulationKeys, 'banAt', 'handcamStartAt', 'handcamEndAt', 'deltaFromStartMs', 'relation'])
    || !isSimulation(data, id)) return false;
  const ban = isoTime(data.banAt);
  const start = isoTime(data.handcamStartAt);
  const end = isoTime(data.handcamEndAt);
  if (![ban, start, end].every(Number.isFinite) || start > end
    || !Number.isInteger(data.deltaFromStartMs) || data.deltaFromStartMs !== ban - start) return false;
  const relation = ban < start ? 'BEFORE_HANDCAM' : ban > end ? 'AFTER_HANDCAM' : 'WITHIN_HANDCAM';
  return data.relation === relation;
}

const messages = {
  INVALID_INPUT: 'Expected a MongoDB reelId with 24 hexadecimal characters',
  REEL_NOT_FOUND: 'Reel not found',
  DATA_UNAVAILABLE: 'Simulated timeline data is unavailable',
  RATE_LIMITED: 'Too many read requests',
  INTERNAL_ERROR: 'Could not read reel data',
  INVALID_RESPONSE: 'Invalid API response',
  NETWORK_ERROR: 'Could not reach the reel API',
};
const httpStatuses = { INVALID_INPUT: 400, REEL_NOT_FOUND: 404, DATA_UNAVAILABLE: 404, RATE_LIMITED: 429, INTERNAL_ERROR: 500 };

export function readError(code, retryAfterMs) {
  return { status: 'error', error: {
    code, message: messages[code], ...(retryAfterMs === undefined ? {} : { retryAfterMs }),
  } };
}

export function validateReadResponse(body, status, kind, id) {
  if (status === 200) {
    const valid = hasExactKeys(body, ['status', 'data']) && body.status === 'ok'
      && (kind === 'telemetry' ? validTelemetry(body.data, id) : validTimeline(body.data, id));
    return valid ? body : readError('INVALID_RESPONSE');
  }
  if (!hasExactKeys(body, ['status', 'error']) || body.status !== 'error') return readError('INVALID_RESPONSE');
  const error = body.error;
  const limited = error?.code === 'RATE_LIMITED';
  if (!hasExactKeys(error, limited ? ['code', 'message', 'retryAfterMs'] : ['code', 'message'])
    || !Object.hasOwn(httpStatuses, error.code) || httpStatuses[error.code] !== status
    || typeof error.message !== 'string' || !error.message.trim()
    || (limited && (!Number.isSafeInteger(error.retryAfterMs) || error.retryAfterMs <= 0))) return readError('INVALID_RESPONSE');
  // Retain the documented code/backoff; never relay arbitrary server diagnostics.
  return readError(error.code, limited ? error.retryAfterMs : undefined);
}

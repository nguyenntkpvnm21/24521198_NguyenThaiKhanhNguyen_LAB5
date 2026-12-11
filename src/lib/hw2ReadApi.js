import { normalizeReelId, readError, validateReadResponse } from './hw2ReadContract.js';

const API_URL = import.meta.env.VITE_API_URL ?? '';
const cancelled = () => ({ status: 'cancelled', reason: 'ABORTED' });

function readReel(id, kind, signal) {
  const reelId = normalizeReelId(id);
  if (signal?.aborted) return Promise.resolve(cancelled());
  if (!reelId) return Promise.resolve(readError('INVALID_INPUT'));

  // Settle immediately on cancellation even when a transport ignores AbortSignal.
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => finish(cancelled());
    signal?.addEventListener('abort', onAbort, { once: true });

    const run = async () => {
      let response;
      try {
        response = await fetch(`${API_URL}/api/v2/reels/${reelId}/${kind}`, { method: 'GET', signal });
      } catch {
        return signal?.aborted ? cancelled() : readError('NETWORK_ERROR');
      }
      if (signal?.aborted) return cancelled();
      try {
        const body = await response.json();
        if (signal?.aborted) return cancelled();
        return validateReadResponse(body, response.status, kind, reelId);
      } catch {
        return signal?.aborted ? cancelled() : readError('INVALID_RESPONSE');
      }
    };
    // Both handlers consume late completion/rejection after cancellation.
    run().then(finish, () => finish(signal?.aborted ? cancelled() : readError('NETWORK_ERROR')));
  });
}

export const fetchReelTelemetry = (id, signal) => readReel(id, 'telemetry', signal);
export const fetchReelTimeline = (id, signal) => readReel(id, 'timeline', signal);

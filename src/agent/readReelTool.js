import { hasExactKeys, normalizeReelId, readError, READ_REEL_SCHEMA } from '../lib/hw2ReadContract.js';

export function createReadReelTool({ name, description, read, lifetimeSignal }) {
  return {
    name,
    description,
    inputSchema: READ_REEL_SCHEMA,
    annotations: { readOnlyHint: true },
    async execute(input, { signal } = {}) {
      const controller = new AbortController();
      const unmount = () => controller.abort('UNMOUNTED');
      const abort = () => controller.abort('ABORTED');
      const cancelled = () => ({ status: 'cancelled', reason: controller.signal.reason });
      if (lifetimeSignal?.aborted) unmount();
      if (signal?.aborted) abort();
      if (controller.signal.aborted) return cancelled();

      const reelId = hasExactKeys(input, ['reelId']) ? normalizeReelId(input.reelId) : null;
      if (!reelId) return readError('INVALID_INPUT');
      lifetimeSignal?.addEventListener('abort', unmount, { once: true });
      signal?.addEventListener('abort', abort, { once: true });
      try {
        const result = await read(reelId, controller.signal);
        return controller.signal.aborted ? cancelled() : result;
      } finally {
        lifetimeSignal?.removeEventListener('abort', unmount);
        signal?.removeEventListener('abort', abort);
      }
    },
  };
}

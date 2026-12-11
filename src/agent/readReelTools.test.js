import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryEvidenceTelemetryTool } from './queryEvidenceTelemetry.js';
import { createCompareBanTimelineTool } from './compareBanTimeline.js';

const id = 'abcdef0123456789abcdef01';
const schema = {
  type: 'object', properties: { reelId: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' } },
  required: ['reelId'], additionalProperties: false,
};

describe.each([
  ['queryEvidenceTelemetry', createQueryEvidenceTelemetryTool, 'telemetry'],
  ['compareBanTimeline', createCompareBanTimelineTool, 'timeline'],
])('%s', (name, create, path) => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn()));

  it('declares the exact read schema and read-only annotation', () => {
    expect(create()).toMatchObject({ name, inputSchema: schema, annotations: { readOnlyHint: true } });
    expect(create().description).toContain('simulated');
  });

  it('validates every invocation, normalizes MongoDB identity and returns the API error envelope', async () => {
    fetch.mockResolvedValue({ status: 404, json: async () => ({
      status: 'error', error: { code: 'REEL_NOT_FOUND', message: 'Reel not found' },
    }) });
    const input = Object.freeze({ reelId: id.toUpperCase() });
    expect(await create().execute(input)).toEqual({ status: 'error', error: {
      code: 'REEL_NOT_FOUND', message: expect.any(String),
    } });
    expect(fetch.mock.calls[0][0]).toBe(`${import.meta.env.VITE_API_URL ?? ''}/api/v2/reels/${id}/${path}`);
    expect(input.reelId).toBe(id.toUpperCase());
  });

  it('rejects missing, wrong, extra and client sample IDs without network activity', async () => {
    for (const input of [undefined, null, [], {}, { reelId: 123 }, { reelId: 'clip-01' },
      { reelId: id, approved: true }, { reelId: id, signal: new AbortController().signal },
      { reelId: id, [Symbol('extra')]: true }]) {
      expect(await create().execute(input)).toEqual({ status: 'error', error: {
        code: 'INVALID_INPUT', message: expect.any(String),
      } });
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not start an already-aborted execution', async () => {
    const controller = new AbortController();
    controller.abort();
    expect(await create().execute({ reelId: id }, { signal: controller.signal })).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('propagates safe 429 backoff and rejects malformed responses without retry', async () => {
    fetch.mockResolvedValueOnce({ status: 429, json: async () => ({
      status: 'error', error: { code: 'RATE_LIMITED', message: 'Too many read requests', retryAfterMs: 2500 },
    }) }).mockResolvedValueOnce({ status: 200, json: async () => ({ secret: 'raw model' }) });
    const tool = create();
    expect(await tool.execute({ reelId: id })).toEqual({ status: 'error', error: {
      code: 'RATE_LIMITED', message: expect.any(String), retryAfterMs: 2500,
    } });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await tool.execute({ reelId: id })).toEqual({ status: 'error', error: {
      code: 'INVALID_RESPONSE', message: expect.any(String),
    } });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('removes execution and lifetime listeners after a completed invocation', async () => {
    fetch.mockResolvedValue({ status: 404, json: async () => ({
      status: 'error', error: { code: 'DATA_UNAVAILABLE', message: 'Unavailable' },
    }) });
    const lifetime = new AbortController();
    const execution = new AbortController();
    const lifetimeRemove = vi.spyOn(lifetime.signal, 'removeEventListener');
    const executionRemove = vi.spyOn(execution.signal, 'removeEventListener');
    const result = await create({ lifetimeSignal: lifetime.signal }).execute({ reelId: id }, { signal: execution.signal });
    expect(result.error.code).toBe('DATA_UNAVAILABLE');
    expect(lifetimeRemove).toHaveBeenCalledWith('abort', expect.any(Function));
    expect(executionRemove).toHaveBeenCalledWith('abort', expect.any(Function));
  });

  it('passes execution cancellation to fetch and settles an ignored-abort request', async () => {
    fetch.mockReturnValue(new Promise(() => {}));
    const controller = new AbortController();
    const pending = create().execute({ reelId: id }, { signal: controller.signal });
    const signal = fetch.mock.calls[0]?.[1].signal;
    controller.abort();
    expect(await pending).toEqual({ status: 'cancelled', reason: 'ABORTED' });
    expect(signal.aborted).toBe(true);
  });
});

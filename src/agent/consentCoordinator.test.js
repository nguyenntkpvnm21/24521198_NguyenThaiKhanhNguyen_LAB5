import { describe, expect, it, vi } from 'vitest';
import { createConsentCoordinator } from './consentCoordinator.js';

const session = { user: { uid: 'A' }, ready: true, generation: 1 };
const setup = () => {
  const onRequest = vi.fn();
  const getSession = vi.fn(() => session);
  const coordinator = createConsentCoordinator({ getSession, onRequest });
  return { coordinator, onRequest, getSession };
};

describe('shared page consent coordinator', () => {
  it('accepts only the current invocation ID, then ignores double or late answers', async () => {
    const { coordinator, onRequest } = setup();
    const action = vi.fn(async () => ({ status: 'done' }));
    const first = coordinator.requestConsent({ kind: 'draft' }, {}, action);
    expect(onRequest).toHaveBeenCalled();
    const oldId = onRequest.mock.calls[0][0].id;
    const second = coordinator.requestConsent({ kind: 'message' }, {}, action);
    const id = onRequest.mock.calls.at(-1)[0].id;
    coordinator.answer(oldId, true);
    expect(action).not.toHaveBeenCalled();
    coordinator.answer(id, true);
    coordinator.answer(id, true);
    expect(await first).toEqual({ status: 'cancelled', reason: 'SUPERSEDED' });
    expect(await second).toEqual({ status: 'done' });
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('keeps ownership after Confirm and cancels an action that ignores its signal', async () => {
    const { coordinator, onRequest } = setup();
    let context;
    const first = coordinator.requestConsent({ kind: 'draft' }, {}, (flow) => {
      context = flow;
      return new Promise(() => {});
    });
    expect(onRequest).toHaveBeenCalled();
    coordinator.answer(onRequest.mock.calls[0][0].id, true);
    await Promise.resolve();
    const second = coordinator.requestConsent({ kind: 'message' }, {}, async () => ({}));
    expect(await first).toEqual({ status: 'cancelled', reason: 'SUPERSEDED' });
    expect(context.signal.aborted).toBe(true);
    expect(context.isCurrent()).toBe(false);
    coordinator.invalidate('USER_CANCELLED');
    await second;
  });

  it('checks session generation again in the Confirm event before starting any action', async () => {
    const { coordinator, onRequest, getSession } = setup();
    const action = vi.fn();
    const pending = coordinator.requestConsent({ kind: 'draft' }, {}, action);
    expect(onRequest).toHaveBeenCalled();
    getSession.mockReturnValue({ ...session, generation: 3 });
    coordinator.answer(onRequest.mock.calls[0][0].id, true);
    expect(await pending).toEqual({ status: 'cancelled', reason: 'SESSION_CHANGED' });
    expect(action).not.toHaveBeenCalled();
  });
});

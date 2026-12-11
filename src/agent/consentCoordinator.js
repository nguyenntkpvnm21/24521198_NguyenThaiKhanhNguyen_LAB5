// Page-owned approval and execution lifetime, shared by every mutating tool.
export function createConsentCoordinator({ getSession, onRequest }) {
  let active = null;
  let disposed = false;
  let nextId = 0;
  const cancelled = (reason) => ({ status: 'cancelled', reason });

  function closePreview(flow) {
    if (!flow.previewOpen) return;
    flow.previewOpen = false;
    if (!disposed) onRequest(null);
  }

  function invalidate(reason) {
    const flow = active;
    if (!flow) return;
    active = null;
    flow.reason = reason;
    closePreview(flow);
    flow.approve(false);
    flow.cancel(cancelled(reason));
    flow.controller.abort(reason);
  }

  function isCurrent(flow) {
    if (disposed || active !== flow || flow.controller.signal.aborted) return false;
    const current = getSession();
    const sameUser = flow.uid === undefined
      ? current.user === flow.session.user : current.user?.uid === flow.uid;
    if (!current.user || !sameUser || current.ready === false
      || current.ready !== flow.session.ready
      || current.authGeneration !== flow.session.authGeneration
      || (current.generation ?? 0) !== (flow.session.generation ?? 0)) {
      invalidate('SESSION_CHANGED');
      return false;
    }
    if (flow.roomId !== undefined && (current.roomId !== flow.roomId
      || (current.roomGeneration ?? 0) !== (flow.session.roomGeneration ?? 0))) {
      invalidate('ROOM_CHANGED');
      return false;
    }
    return true;
  }

  return {
    async requestConsent(request, { signal, session = getSession() } = {}, action) {
      if (disposed) return cancelled('UNMOUNTED');
      if (signal?.aborted) return cancelled('ABORTED');
      invalidate('SUPERSEDED');
      const flow = {
        id: ++nextId, session: Object.freeze({ ...session }), uid: session.user?.uid,
        roomId: request.kind === 'message' ? request.roomId : undefined,
        controller: new AbortController(), previewOpen: true, reason: null,
      };
      const approval = new Promise((resolve) => { flow.approve = resolve; });
      const cancellation = new Promise((resolve) => { flow.cancel = resolve; });
      const abort = () => { if (active === flow) invalidate('ABORTED'); };
      active = flow;
      signal?.addEventListener('abort', abort, { once: true });
      const context = {
        session: flow.session,
        signal: flow.controller.signal,
        isCurrent: () => isCurrent(flow),
        cancelled: () => cancelled(flow.reason ?? 'SESSION_CHANGED'),
      };
      try {
        onRequest(Object.freeze({ ...request, id: flow.id }));
        const work = async () => {
          if (!await approval || !isCurrent(flow)) return context.cancelled();
          return action(context);
        };
        // Cancellation settles even when token/fetch implementations ignore abort.
        // Promise.race also consumes a late action rejection.
        const result = await Promise.race([work(), cancellation]);
        return flow.reason ? cancelled(flow.reason) : result;
      } finally {
        signal?.removeEventListener('abort', abort);
        if (active === flow) {
          closePreview(flow);
          active = null;
        }
      }
    },
    answer(id, approved) {
      const flow = active;
      if (!flow || id !== flow.id || !flow.previewOpen || !isCurrent(flow)) return;
      if (approved !== true) {
        invalidate('USER_CANCELLED');
        return;
      }
      closePreview(flow);
      flow.approve(true);
    },
    invalidate,
    invalidateRoom() {
      if (active?.roomId !== undefined) invalidate('ROOM_CHANGED');
    },
    dispose() {
      disposed = true;
      invalidate('UNMOUNTED');
    },
  };
}

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { registerWebMcpTools } from '../agent/webmcp.js';
import { createSearchEvidenceClipsTool } from '../agent/searchEvidenceClips.js';
import { createSendSupportMessageTool } from '../agent/sendSupportMessage.js';
import { createQueryEvidenceTelemetryTool } from '../agent/queryEvidenceTelemetry.js';
import { createCompareBanTimelineTool } from '../agent/compareBanTimeline.js';
import { createDraftCommunityAppealTool } from '../agent/draftCommunityAppeal.js';
import { createConsentCoordinator } from '../agent/consentCoordinator.js';
import { postMessage } from '../lib/chatApi.js';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import useAuth from './useAuth.js';

export default function useAgentTools() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const { user, ready, generation: authGeneration, getSessionSnapshot } = useAuth();
  const [consentRequest, setConsentRequest] = useState(null);
  const [draftError, setDraftError] = useState(null);
  const coordinatorRef = useRef(null);
  const toolsRef = useRef(null);
  const sessionRef = useRef({
    evidenceList: state.evidenceList, roomId: state.activeRoom, user, ready,
    roomGeneration: state.roomGeneration,
    uid: user?.uid ?? null, authGeneration, generation: 0, getSessionSnapshot,
  });

  // Publish committed identity before paint and before another event can approve.
  // Auth generation retains logout/login transitions that React may batch.
  useLayoutEffect(() => {
    const previous = sessionRef.current;
    const uid = user?.uid ?? null;
    const changed = previous.uid !== uid || previous.ready !== ready
      || previous.authGeneration !== authGeneration;
    const roomChanged = previous.roomId !== state.activeRoom || previous.roomGeneration !== state.roomGeneration;
    sessionRef.current = {
      evidenceList: state.evidenceList, roomId: state.activeRoom, user, ready, uid, authGeneration, getSessionSnapshot,
      roomGeneration: state.roomGeneration,
      generation: previous.generation + (changed ? 1 : 0),
    };
    if (changed) {
      coordinatorRef.current?.invalidate('SESSION_CHANGED');
      dispatch({ type: 'CLEAR_APPEAL_DRAFT' });
      setDraftError(null);
    } else if (roomChanged) {
      coordinatorRef.current?.invalidateRoom();
    }
  }, [user, ready, authGeneration, getSessionSnapshot, state.evidenceList, state.activeRoom, state.roomGeneration, dispatch]);

  useLayoutEffect(() => {
    const lifetime = new AbortController();
    const getSession = () => {
      const committed = sessionRef.current;
      const live = committed.getSessionSnapshot?.();
      return live ? {
        ...committed, user: live.user, ready: live.ready,
        uid: live.user?.uid ?? null, authGeneration: live.generation,
      } : committed;
    };
    const coordinator = createConsentCoordinator({ getSession, onRequest: setConsentRequest });
    coordinatorRef.current = coordinator;

    const tools = [
      createSearchEvidenceClipsTool(() => sessionRef.current.evidenceList),
      createSendSupportMessageTool({ getSession, coordinator, postMessage }),
      createQueryEvidenceTelemetryTool({ lifetimeSignal: lifetime.signal }),
      createCompareBanTimelineTool({ lifetimeSignal: lifetime.signal }),
      createDraftCommunityAppealTool({
        getSession, coordinator,
        stageDraft: (payload) => {
          dispatch({ type: 'STAGE_APPEAL_DRAFT', payload });
          setDraftError(null);
        },
        onError: (error, session) => setDraftError({
          ...error, ownerUid: session.uid, authGeneration: session.authGeneration,
        }),
      }),
    ];
    toolsRef.current = tools;
    const unregister = registerWebMcpTools(tools);

    return () => {
      coordinator.dispose();
      lifetime.abort();
      unregister();
      if (coordinatorRef.current === coordinator) coordinatorRef.current = null;
      if (toolsRef.current === tools) toolsRef.current = null;
    };
  }, [dispatch]);

  // A stale UI answer cannot approve a newer preview.
  const requestId = consentRequest?.id;
  const answerConsent = useCallback((approved) => {
    coordinatorRef.current?.answer(requestId, approved);
  }, [requestId]);

  const ownsDraft = ready === true && user?.uid && state.appealDraft?.ownerUid === user.uid;
  const ownsError = ready === true && user?.uid && draftError?.ownerUid === user.uid
    && draftError.authGeneration === authGeneration;
  // Human controls use the same instances and approval coordinator as WebMCP.
  const executeHw2Tool = useCallback((name, input, options) => {
    const tool = toolsRef.current?.find((item) => item.name === name);
    return tool ? tool.execute(input, options) : Promise.resolve({ status: 'cancelled', reason: 'UNMOUNTED' });
  }, []);
  return {
    consentRequest, answerConsent, executeHw2Tool,
    appealDraft: ownsDraft ? state.appealDraft : null,
    draftError: ownsError ? draftError : null,
  };
}

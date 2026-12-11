import { useCallback, useEffect, useRef, useState } from 'react';
import { registerWebMcpTools } from '../agent/webmcp.js';
import { createSearchEvidenceClipsTool } from '../agent/searchEvidenceClips.js';
import { createSendSupportMessageTool } from '../agent/sendSupportMessage.js';
import { createQueryEvidenceTelemetryTool } from '../agent/queryEvidenceTelemetry.js';
import { createCompareBanTimelineTool } from '../agent/compareBanTimeline.js';
import { postMessage } from '../lib/chatApi.js';
import { useAppState } from '../context/appContexts.js';
import useAuth from './useAuth.js';

export default function useAgentTools() {
  const state = useAppState();
  const { user } = useAuth();
  const [consentRequest, setConsentRequest] = useState(null);
  const sessionRef = useRef({ evidenceList: state.evidenceList, roomId: state.activeRoom, user });
  const resolverRef = useRef(null);

  // Keep the latest state readable by tools without re-registering them.
  useEffect(() => {
    sessionRef.current = { evidenceList: state.evidenceList, roomId: state.activeRoom, user };
  });

  useEffect(() => {
    const lifetime = new AbortController();
    const requestConsent = (text) =>
      new Promise((resolve) => {
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        setConsentRequest({ text });
      });

    const tools = [
      createSearchEvidenceClipsTool(() => sessionRef.current.evidenceList),
      createSendSupportMessageTool({
        getSession: () => sessionRef.current,
        requestConsent,
        postMessage,
      }),
      createQueryEvidenceTelemetryTool({ lifetimeSignal: lifetime.signal }),
      createCompareBanTimelineTool({ lifetimeSignal: lifetime.signal }),
    ];
    const unregister = registerWebMcpTools(tools);

    return () => {
      // Unregistering alone does not cancel in-flight executions.
      lifetime.abort();
      unregister();
      resolverRef.current?.(false);
      resolverRef.current = null;
    };
  }, []);

  const answerConsent = useCallback((approved) => {
    resolverRef.current?.(approved);
    resolverRef.current = null;
    setConsentRequest(null);
  }, []);

  return { consentRequest, answerConsent };
}

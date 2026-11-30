import { useEffect, useRef } from 'react';
import { registerWebMcpTools } from '../agent/webmcp.js';
import { createSearchEvidenceClipsTool } from '../agent/searchEvidenceClips.js';
import { useAppState } from '../context/appContexts.js';

export default function useAgentTools() {
  const state = useAppState();
  const stateRef = useRef(state);

  // Keep the latest state readable by tools without re-registering them.
  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    const tools = [createSearchEvidenceClipsTool(() => stateRef.current.evidenceList)];
    return registerWebMcpTools(tools);
  }, []);
}
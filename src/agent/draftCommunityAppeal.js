import { DRAFT_INPUT_SCHEMA, normalizeDraftInput, SIMULATION_LABEL } from '../lib/draftContract.js';
import { fetchReelTelemetry } from '../lib/hw2ReadApi.js';

export function createDraftCommunityAppealTool({ getSession, coordinator, stageDraft, onError = () => {} }) {
  return {
    name: 'draftCommunityAppeal',
    description: 'Preview a simulated community appeal and, only after human confirmation and one verification read, stage it locally. Nothing is posted.',
    inputSchema: DRAFT_INPUT_SCHEMA,
    annotations: { readOnlyHint: false },
    async execute(input, { signal } = {}) {
      const snapshot = normalizeDraftInput(input);
      if (!snapshot) return { status: 'error', error: {
        code: 'INVALID_INPUT', message: 'Expected only reelId, title (1-120 characters), and body (1-4000 characters).',
      } };
      if (signal?.aborted) return { status: 'cancelled', reason: 'ABORTED' };
      const session = getSession();
      if (session.ready !== true || !session.user?.uid) return { status: 'error', error: {
        code: 'UNAUTHENTICATED', message: 'Wait for sign-in to finish and sign in before creating a draft.',
      } };
      const ownerUid = session.user.uid;
      const draft = Object.freeze({ ...snapshot, simulated: true, simulationLabel: SIMULATION_LABEL });
      return coordinator.requestConsent({ kind: 'draft', draft }, { signal, session }, async (flow) => {
        if (!flow.isCurrent()) return flow.cancelled();
        const result = await fetchReelTelemetry(draft.reelId, flow.signal);
        if (!flow.isCurrent()) return flow.cancelled();
        if (result.status !== 'ok') {
          if (result.status === 'error') onError(result.error, flow.session);
          return result;
        }
        // No asynchronous gap between the final ownership check and local write.
        stageDraft({ ...draft, ownerUid });
        return { status: 'staged', draft };
      });
    },
  };
}

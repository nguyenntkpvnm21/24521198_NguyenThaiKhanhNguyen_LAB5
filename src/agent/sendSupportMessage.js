import { createConsentCoordinator } from './consentCoordinator.js';
import { getChatRoom } from '../lib/chatRooms.js';

const MAX_LENGTH = 500;

export function createSendSupportMessageTool({ getSession, requestConsent, postMessage, coordinator }) {
  // The page injects one coordinator shared with the draft tool. Standalone
  // callers receive the text plus destination snapshot and return a boolean.
  const consent = coordinator ?? createConsentCoordinator({
    getSession,
    onRequest(request) {
      if (!request) return;
      Promise.resolve(requestConsent(request.text, Object.freeze({ roomId: request.roomId, roomName: request.roomName }))).then(
        (approved) => consent.answer(request.id, approved),
        () => consent.answer(request.id, false),
      );
    },
  });
  return {
    name: 'sendSupportMessage',
    description:
      'Post a public message to the selected chat room shown in the preview. The signed-in person must approve the exact text and destination first; changing rooms cancels approval.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          minLength: 1,
          maxLength: MAX_LENGTH,
          description: 'The message to post, 1 to 500 characters.',
        },
      },
      required: ['text'],
    },
    annotations: { readOnlyHint: false, consequentialHint: true },
    async execute(input, { signal } = {}) {
      const raw = input?.text;
      if (typeof raw !== 'string') throw new Error('text must be a string');
      const text = raw.trim();
      if (text.length < 1 || text.length > MAX_LENGTH) {
        throw new Error(`text must be 1-${MAX_LENGTH} characters`);
      }

      const session = getSession();
      if (!session.user || session.ready === false) {
        return { status: 'error', error: 'Sign in with Google on the page before sending a message.' };
      }
      const room = getChatRoom(session.roomId);
      if (!room) return { status: 'error', error: 'Choose a supported chat room before sending a message.' };

      const result = await consent.requestConsent({ kind: 'message', text, roomId: room.id, roomName: room.name }, { signal, session }, async (flow) => {
        if (!flow.isCurrent()) return flow.cancelled();
        const token = await session.user.getIdToken();
        if (!flow.isCurrent()) return flow.cancelled();
        await postMessage(room.id, text, token, flow.signal);
        return flow.isCurrent() ? { status: 'sent' } : flow.cancelled();
      });
      if (result.status === 'cancelled' && result.reason === 'SESSION_CHANGED') {
        return { status: 'error', error: 'You were signed out before the message was sent.' };
      }
      return result.status === 'cancelled' ? { status: 'cancelled' } : result;
    },
  };
}

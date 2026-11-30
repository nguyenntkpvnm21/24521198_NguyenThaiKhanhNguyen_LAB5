const MAX_LENGTH = 500;

export function createSendSupportMessageTool({ getSession, requestConsent, postMessage }) {
  return {
    name: 'sendSupportMessage',
    description:
      'Post a public message to the Evidence discussion room. The signed-in person must approve the exact text first.',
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
    async execute(input) {
      const raw = input?.text;
      if (typeof raw !== 'string') throw new Error('text must be a string');
      const text = raw.trim();
      if (text.length < 1 || text.length > MAX_LENGTH) {
        throw new Error(`text must be 1-${MAX_LENGTH} characters`);
      }

      if (!getSession().user) {
        return { status: 'error', error: 'Sign in with Google on the page before sending a message.' };
      }

      const approved = await requestConsent(text);
      if (!approved) return { status: 'cancelled' };

      // Read the session again: the person may have signed out while the dialog was open.
      const { user, roomId } = getSession();
      if (!user) {
        return { status: 'error', error: 'You were signed out before the message was sent.' };
      }
      await postMessage(roomId, text, await user.getIdToken());
      return { status: 'sent' };
    },
  };
}
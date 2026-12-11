// Bridges MongoDB inserts to Pusher so every client gets messages in real time.
import { CHAT_ROOMS } from '../src/lib/chatRooms.js';

export function startMessageStream({
  ChatMessage,
  pusher,
  onError = console.error,
  retryDelayMs = 2000,
  maxRetries = 5,
}) {
  let current = null;
  let timer = null;
  let stopped = false;
  let retries = 0;

  function open() {
    const stream = ChatMessage.watch([{ $match: {
      operationType: 'insert',
      'fullDocument.roomId': { $in: CHAT_ROOMS.map(room => room.id) },
    } }]);
    current = stream;
    let failed = false;

    stream.on('change', async ({ fullDocument: doc }) => {
      retries = 0;
      try {
        await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
          _id: String(doc._id),
          text: doc.text,
          senderName: doc.senderName,
          createdAt: doc.createdAt,
        });
      } catch (err) {
        onError(err);
      }
    });

    const fail = (err) => {
      if (failed || stopped) return;
      failed = true;
      onError(err ?? new Error('Change stream closed'));
      stream.close().catch(() => {});
      if (retries >= maxRetries) {
        onError(new Error(`Change stream stopped after ${maxRetries} retries`));
        return;
      }
      retries += 1;
      timer = setTimeout(open, retryDelayMs);
    };
    stream.on('error', fail);
    stream.on('close', () => fail());
  }

  open();

  return {
    async stop() {
      stopped = true;
      clearTimeout(timer);
      await current?.close();
    },
  };
}

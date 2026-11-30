import { Router } from 'express';
import { createVerifyToken } from '../middleware/verifyFirebaseToken.js';

const MAX_TEXT = 500;
const HISTORY_LIMIT = 50;

export function createRoomsRouter({ ChatMessage }, verifyIdToken) {
  const router = Router();
  const requireUser = createVerifyToken(verifyIdToken);

  router.get('/:roomId/messages', async (req, res) => {
    const rows = await ChatMessage.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1 })
      .limit(HISTORY_LIMIT)
      .lean();
    res.json(rows.toReversed());
  });

  // Insert only. Realtime delivery is done by the Change Stream, never here.
  router.post('/:roomId/messages', requireUser, async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (text.length === 0 || text.length > MAX_TEXT) {
      return res.status(400).json({ error: `Text must be 1-${MAX_TEXT} characters` });
    }
    const doc = await ChatMessage.create({
      roomId: req.params.roomId,
      text,
      senderUid: req.user.uid,
      senderName: req.user.name,
      role: 'member',
    });
    res.status(201).json({
      _id: doc._id,
      text: doc.text,
      senderName: doc.senderName,
      createdAt: doc.createdAt,
    });
  });

  return router;
}
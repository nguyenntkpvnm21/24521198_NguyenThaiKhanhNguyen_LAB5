import { Router } from 'express';
import { hashVoter } from '../lib/voterHash.js';
import { createVerifyToken } from '../middleware/verifyFirebaseToken.js';

function isInvalidReelId(error) {
  return (
    error.name === 'CastError' || error.errors?.reelId?.name === 'CastError'
  );
}

export function createReelsRouter(
  { EvidenceReel, AppealSignature },
  verifyIdToken,
) {
  const router = Router();
  const requireAuth = createVerifyToken(verifyIdToken);

  router.get('/', async (req, res) => {
    const reels = await EvidenceReel.find()
      .sort({ createdAt: -1, endorsements: -1 })
      .lean();
    res.json(reels);
  });

  router.patch('/:id/endorse', requireAuth, async (req, res) => {
    const reelId = req.params.id;
    const voterHash = hashVoter(req.ip, req.user.uid);

    try {
      await AppealSignature.create({ reelId, voterHash });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'Already endorsed' });
      }
      if (isInvalidReelId(error)) {
        return res.status(400).json({ error: 'Invalid reel id' });
      }
      throw error;
    }

    let reel;
    try {
      reel = await EvidenceReel.findByIdAndUpdate(
        reelId,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true },
      );
    } catch (error) {
      await AppealSignature.deleteOne({ reelId, voterHash });
      throw error;
    }

    if (!reel) {
      await AppealSignature.deleteOne({ reelId, voterHash });
      return res.status(404).json({ error: 'Reel not found' });
    }
    return res.status(200).json(reel);
  });

  return router;
}

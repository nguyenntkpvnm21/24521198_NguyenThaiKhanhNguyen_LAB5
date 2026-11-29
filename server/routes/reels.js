import { Router } from 'express';

export function createReelsRouter({ EvidenceReel }) {
  const router = Router();

  router.get('/', async (req, res) => {
    const reels = await EvidenceReel.find()
      .sort({ createdAt: -1, endorsements: -1 })
      .lean();
    res.json(reels);
  });

  router.patch('/:id/endorse', async (req, res) => {
    const reel = await EvidenceReel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    );
    if (!reel) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    return res.status(200).json(reel);
  });

  return router;
}
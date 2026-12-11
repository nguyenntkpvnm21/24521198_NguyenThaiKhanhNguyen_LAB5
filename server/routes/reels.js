import { Router } from 'express';
import { hashVoter } from '../lib/voterHash.js';
import { createVerifyToken } from '../middleware/verifyFirebaseToken.js';
import { toTelemetryDto } from '../services/telemetryDto.js';
import { toTimelineDto } from '../services/timelineDto.js';

function isInvalidReelId(error) {
  return (
    error.name === 'CastError' || error.errors?.reelId?.name === 'CastError'
  );
}

export function createReelsRouter(
  { EvidenceReel, AppealSignature },
  verifyIdToken,
  readQuota,
) {
  const router = Router();
  const requireAuth = createVerifyToken(verifyIdToken);

  router.get('/', async (req, res) => {
    const reels = await EvidenceReel.find()
      .sort({ createdAt: -1, endorsements: -1 })
      .lean();
    res.json(reels);
  });

  function readReel(project) {
    return async (req, res) => {
      if (req.aborted || res.destroyed) return;
      const id = req.params.id;
      if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({
          status: 'error', error: { code: 'INVALID_INPUT', message: 'Invalid reel id' },
        });
      }

      const admission = readQuota.reserve(req.ip);
      if (!admission.allowed) {
        res.set('Retry-After', String(Math.ceil(admission.retryAfterMs / 1000)));
        return res.status(429).json({
          status: 'error',
          error: {
            code: 'RATE_LIMITED', message: 'Too many read requests',
            retryAfterMs: admission.retryAfterMs,
          },
        });
      }

      try {
        const reel = await EvidenceReel.findById(id.toLowerCase()).lean();
        if (req.aborted || res.destroyed) return;
        if (reel == null) {
          return res.status(404).json({
            status: 'error', error: { code: 'REEL_NOT_FOUND', message: 'Reel not found' },
          });
        }
        const result = project(reel);
        const status = result.status === 'ok' ? 200
          : result.error.code === 'DATA_UNAVAILABLE' ? 404 : 500;
        return res.status(status).json(result);
      } catch {
        if (req.aborted || res.destroyed) return;
        return res.status(500).json({
          status: 'error', error: { code: 'INTERNAL_ERROR', message: 'Could not read reel data' },
        });
      }
    };
  }

  router.get('/:id/telemetry', readReel(toTelemetryDto));
  router.get('/:id/timeline', readReel(toTimelineDto));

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

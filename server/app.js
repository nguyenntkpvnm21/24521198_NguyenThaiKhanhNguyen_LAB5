import express from 'express';
import { createReelsRouter } from './routes/reels.js';
import { createRoomsRouter } from './routes/rooms.js';
import { createReadQuota } from './lib/readQuota.js';

export function createApp({ models, clientOrigin, verifyIdToken, now = Date.now }) {
  const app = express();
  const readQuota = createReadQuota({ now });

  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', clientOrigin);
    res.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Expose-Headers', 'Retry-After');
    res.set('Vary', 'Origin');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });

  app.use(express.json());
  app.use('/api/v2/reels', createReelsRouter(models, verifyIdToken, readQuota));
  app.use('/api/v2/rooms', createRoomsRouter(models, verifyIdToken));

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err, req, res, _next) => {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid reel id' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

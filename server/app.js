import express from 'express';
import { createReelsRouter } from './routes/reels.js';
import { createRoomsRouter } from './routes/rooms.js';

export function createApp({ models, clientOrigin, verifyIdToken }) {
  const app = express();

  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', clientOrigin);
    res.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Vary', 'Origin');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });

  app.use(express.json());
  app.use('/api/v2/reels', createReelsRouter(models, verifyIdToken));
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

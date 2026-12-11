import dns from 'node:dns';
import { fileURLToPath } from 'node:url';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { createApp } from './app.js';
import { startMessageStream } from './changeStream.js';
import AppealSignature from './models/AppealSignature.js';
import ChatMessage from './models/ChatMessage.js';
import EvidenceReel from './models/EvidenceReel.js';

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(','));
}

await mongoose.connect(process.env.MONGODB_URI);

// Credentials come from GOOGLE_APPLICATION_CREDENTIALS (a file path outside the repo)
initializeApp({ credential: applicationDefault() });
const verifyIdToken = (token) => getAuth().verifyIdToken(token);

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});

startMessageStream({ ChatMessage, pusher });

const app = createApp({
  models: { EvidenceReel, ChatMessage, AppealSignature },
  clientOrigin: process.env.CLIENT_ORIGIN,
  verifyIdToken,
  distDir: process.env.NODE_ENV === 'production'
    ? fileURLToPath(new URL('../dist/', import.meta.url)) : undefined,
});

const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on 0.0.0.0:${port}`);
});

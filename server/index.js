import dns from 'node:dns';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import EvidenceReel from './models/EvidenceReel.js';

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(','));
}

await mongoose.connect(process.env.MONGODB_URI);

const app = createApp({
  models: { EvidenceReel },
  clientOrigin: process.env.CLIENT_ORIGIN,
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
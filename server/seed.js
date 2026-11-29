import dns from 'node:dns';
import mongoose from 'mongoose';
import EvidenceReel from './models/EvidenceReel.js';

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(','));
}

await mongoose.connect(process.env.MONGODB_URI);
await EvidenceReel.deleteMany({});
const created = await EvidenceReel.insertMany([
  { title: 'Sample reel 1', videoUrl: '/videos/sample-1.mp4', fps: 60, verticalRecoilDeg: 12.4 },
  { title: 'Sample reel 2', videoUrl: '/videos/sample-2.mp4', fps: 59.6, verticalRecoilDeg: 13.5 },
  { title: 'Sample reel 3', videoUrl: '/videos/sample-3.mp4', fps: 58.9, verticalRecoilDeg: 11.8 },
]);
console.log(`Seeded ${created.length} reels`);
await mongoose.disconnect();
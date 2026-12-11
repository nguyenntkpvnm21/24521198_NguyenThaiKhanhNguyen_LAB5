import dns from 'node:dns';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import EvidenceReel from './models/EvidenceReel.js';
import AppealSignature from './models/AppealSignature.js';
import ChatMessage from './models/ChatMessage.js';
import { FixtureError, normalizeFixtureId, updateHw2Fixture } from './fixtures/hw2Demo.js';

export function parseFixtureArgs(argv) {
  const values = new Map();
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    if (!['--reel-id', '--dry-run', '--apply', '--review-token'].includes(flag) || values.has(flag)) {
      throw new FixtureError('INVALID_ARGUMENTS', 'Unknown or duplicate fixture argument');
    }
    if (flag === '--reel-id' || flag === '--review-token') {
      const value = argv[++i];
      if (!value || value.startsWith('--')) throw new FixtureError('INVALID_ARGUMENTS', 'Fixture argument value is missing');
      values.set(flag, value);
    } else values.set(flag, true);
  }
  const reelId = normalizeFixtureId(values.get('--reel-id'));
  const apply = values.has('--apply');
  const reviewToken = values.get('--review-token');
  if (!reelId || (apply && values.has('--dry-run')) || (apply && !/^[0-9a-f]{64}$/.test(reviewToken ?? ''))
    || (!apply && reviewToken !== undefined)) {
    throw new FixtureError('INVALID_ARGUMENTS', 'Supply an exact reel ID and either dry-run or apply with its dry-run review token');
  }
  return { reelId, apply, ...(reviewToken === undefined ? {} : { reviewToken }) };
}

async function counters(reelId) {
  const [reels, signatures, targetSignatures, chatMessages] = await Promise.all([
    EvidenceReel.countDocuments({}), AppealSignature.countDocuments({}),
    AppealSignature.countDocuments({ reelId }), ChatMessage.countDocuments({}),
  ]);
  return { reels, signatures, targetSignatures, chatMessages };
}

async function main() {
  // Bound DNS/connection/query stalls without printing driver exceptions/URIs.
  const deadline = setTimeout(() => {
    console.error(JSON.stringify({ status: 'error', error: {
      code: 'TIMEOUT', message: 'Command timed out; any apply outcome is unverified. Inspect with dry-run before retrying.',
    } }));
    process.exit(1);
  }, 30000);
  try {
    const options = parseFixtureArgs(process.argv.slice(2));
    if (!process.env.MONGODB_URI) throw new FixtureError('CONFIGURATION', 'Database configuration is unavailable');
    if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(','));
    // Do not implicitly create collections or indexes in a maintenance command.
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000, autoIndex: false, autoCreate: false,
    });
    const countersBefore = await counters(options.reelId);
    const result = await updateHw2Fixture({ model: EvidenceReel, ...options });
    const countersAfter = await counters(options.reelId);
    console.log(JSON.stringify({ ...result, countersBefore, countersAfter }, null, 2));
  } catch (error) {
    console.error(JSON.stringify({ status: 'error', error: {
      code: error instanceof FixtureError ? error.code : 'DATABASE_ERROR',
      message: error instanceof FixtureError ? error.message : 'Database operation failed; no retry attempted. Inspect with dry-run before any further apply.',
    } }));
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    clearTimeout(deadline);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await main();

import { createHash } from 'node:crypto';

export function hashVoter(ip, uid) {
  return createHash('sha256').update(`${ip}|${uid}`).digest('hex');
}
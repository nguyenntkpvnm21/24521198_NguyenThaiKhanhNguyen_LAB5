import { fetchReelTelemetry } from '../lib/hw2ReadApi.js';
import { createReadReelTool } from './readReelTool.js';

export function createQueryEvidenceTelemetryTool({ lifetimeSignal } = {}) {
  return createReadReelTool({
    name: 'queryEvidenceTelemetry',
    description: 'Read simulated scalar telemetry and stored FPS sample statistics by MongoDB reel ID; insufficient samples are labelled.',
    read: fetchReelTelemetry,
    lifetimeSignal,
  });
}

import { fetchReelTimeline } from '../lib/hw2ReadApi.js';
import { createReadReelTool } from './readReelTool.js';

export function createCompareBanTimelineTool({ lifetimeSignal } = {}) {
  return createReadReelTool({
    name: 'compareBanTimeline',
    description: 'Compare simulated ban and handcam times by MongoDB reel ID; these fictional events do not verify footage.',
    read: fetchReelTimeline,
    lifetimeSignal,
  });
}

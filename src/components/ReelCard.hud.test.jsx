import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReelCard from './ReelCard.jsx';

describe('ReelCard telemetry HUD', () => {
  it('renders the HUD for the reel', () => {
    render(
      <ReelCard
        reel={{
          _id: 'reel-1',
          title: 'Sample reel 1',
          videoUrl: '/videos/sample-1.mp4',
          fps: 60,
          verticalRecoilDeg: 12.4,
        }}
      />,
    );
    expect(screen.getByText('NOMINAL')).toBeTruthy();
    expect(screen.getByText(/verticalRecoilDeg: 12.4°/)).toBeTruthy();
  });
});

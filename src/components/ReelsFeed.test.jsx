import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReelsFeed from './ReelsFeed.jsx';

const reels = [1, 2, 3].map((n) => ({
  _id: `reel-${n}`,
  title: `Sample reel ${n}`,
  videoUrl: `/videos/sample-${n}.mp4`,
  fps: 60,
  verticalRecoilDeg: 10,
}));

describe('ReelsFeed', () => {
  it('renders one article per reel inside a labelled scroll region', () => {
    render(<ReelsFeed reels={reels} />);
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByRole('region', { name: /reel feed/i })).toBeTruthy();
  });

  it('shows the ticker with the sample data wording', () => {
    render(<ReelsFeed reels={reels} />);
    expect(screen.getAllByText(/fictional reels/i).length).toBeGreaterThan(0);
  });

  it('shows an empty message without reels', () => {
    render(<ReelsFeed reels={[]} />);
    expect(screen.getByText('No reels to show.')).toBeTruthy();
  });
});
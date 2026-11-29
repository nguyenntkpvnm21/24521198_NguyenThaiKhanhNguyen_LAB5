import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReelCard from './ReelCard.jsx';

const reel = {
  _id: 'reel-1',
  title: 'Sample reel 1',
  videoUrl: '/videos/sample-1.mp4',
  fps: 60,
  verticalRecoilDeg: 12.4,
  endorsements: 4,
};

describe('ReelCard endorse', () => {
  it('shows the count and calls onEndorse with the reel id', () => {
    const onEndorse = vi.fn();
    render(<ReelCard reel={reel} onEndorse={onEndorse} />);
    expect(screen.getByText('Endorsements: 4')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /endorse reel/i }));
    expect(onEndorse).toHaveBeenCalledWith('reel-1');
  });

  it('hides the endorse button without a handler', () => {
    render(<ReelCard reel={reel} />);
    expect(screen.queryByRole('button', { name: /endorse reel/i })).toBeNull();
  });
});
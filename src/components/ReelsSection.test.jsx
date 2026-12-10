import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReelsSection from './ReelsSection.jsx';

vi.mock('../hooks/useAuth.js', () => ({
  default: () => ({ user: { getIdToken: async () => 'tok-1' } }),
}));

const listed = {
  _id: 'reel-1',
  title: 'Sample reel 1',
  videoUrl: '/videos/sample-1.mp4',
  fps: 60,
  verticalRecoilDeg: 12.4,
  endorsements: 4,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ReelsSection', () => {
  describe('when the API answers', () => {
    beforeEach(() => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url, options) =>
          options?.method === 'PATCH'
            ? Response.json({ ...listed, endorsements: 5 })
            : Response.json([listed]),
        ),
      );
    });

    it('loads reels and updates the count after endorsing', async () => {
      render(<ReelsSection />);
      expect(await screen.findByText('Endorsements: 4')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /endorse reel/i }));
      expect(await screen.findByText('Endorsements: 5')).toBeTruthy();
      expect(fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/api\/v2\/reels\/reel-1\/endorse$/),
        expect.objectContaining({
          method: 'PATCH',
          headers: { Authorization: 'Bearer tok-1' },
        }),
      );
    });
  });

  it('shows an alert when loading fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    render(<ReelsSection />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});

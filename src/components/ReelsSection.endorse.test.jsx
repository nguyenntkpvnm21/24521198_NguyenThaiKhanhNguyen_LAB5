import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReelsSection from './ReelsSection.jsx';
import { ApiError } from '../lib/reelsApi.js';

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  endorseReel: vi.fn(),
  fetchReels: vi.fn(),
}));

vi.mock('../hooks/useAuth.js', () => ({ default: mocks.useAuth }));
vi.mock('../lib/reelsApi.js', async (importOriginal) => ({
  ...(await importOriginal()),
  endorseReel: mocks.endorseReel,
  fetchReels: mocks.fetchReels,
}));
vi.mock('./ReelsFeed.jsx', () => ({
  default: ({ reels, onEndorse }) => (
    <section>
      {reels.map((reel) => (
        <button key={reel._id} type="button" onClick={() => onEndorse(reel._id)}>
          {`endorse ${reel.endorsements}`}
        </button>
      ))}
    </section>
  ),
}));

const signedIn = {
  user: { getIdToken: async () => 'tok-1' },
  ready: true,
  signIn: vi.fn(),
  signOut: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useAuth.mockReturnValue(signedIn);
  mocks.fetchReels.mockResolvedValue([{ _id: 'reel-1', endorsements: 1 }]);
});

async function clickEndorse() {
  fireEvent.click(await screen.findByRole('button', { name: /endorse/i }));
}

describe('ReelsSection endorse flow', () => {
  it('asks the user to sign in and sends no request when signed out', async () => {
    mocks.useAuth.mockReturnValue({ ...signedIn, user: null });
    render(<ReelsSection />);
    await clickEndorse();
    expect(await screen.findByText('Sign in to endorse a reel.')).toBeTruthy();
    expect(mocks.endorseReel).not.toHaveBeenCalled();
  });

  it('sends the ID token and updates the count on success', async () => {
    mocks.endorseReel.mockResolvedValue({ _id: 'reel-1', endorsements: 2 });
    render(<ReelsSection />);
    await clickEndorse();
    expect(await screen.findByText('endorse 2')).toBeTruthy();
    expect(mocks.endorseReel).toHaveBeenCalledWith('reel-1', 'tok-1');
  });

  it('shows a status message on 409 and keeps the count', async () => {
    mocks.endorseReel.mockRejectedValue(new ApiError('Already endorsed', 409));
    render(<ReelsSection />);
    await clickEndorse();
    const note = await screen.findByText('You already endorsed this reel.');
    expect(note.getAttribute('role')).toBe('status');
    expect(screen.getByRole('button', { name: /endorse/i }).textContent).toBe(
      'endorse 1',
    );
  });

  it('asks to sign in again on 401', async () => {
    mocks.endorseReel.mockRejectedValue(new ApiError('Unauthorized', 401));
    render(<ReelsSection />);
    await clickEndorse();
    const note = await screen.findByText(
      'Your session expired. Sign in again to endorse.',
    );
    expect(note.getAttribute('role')).toBe('alert');
  });

  it('shows a generic alert for other errors', async () => {
    mocks.endorseReel.mockRejectedValue(new ApiError('boom', 500));
    render(<ReelsSection />);
    await clickEndorse();
    const note = await screen.findByText('Could not save the endorsement.');
    expect(note.getAttribute('role')).toBe('alert');
  });
});

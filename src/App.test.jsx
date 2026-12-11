import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { SAMPLE_DATA_NOTICE } from './data/evidenceClips.js';

vi.mock('./hooks/useAuth.js', () => ({
  default: () => ({
    user: null,
    ready: true,
    signIn: async () => {},
    signOut: async () => {},
  }),
}));
vi.mock('./hooks/useRealtimeRoom.js', () => ({ default: () => {} }));

describe('App shell', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', () => new Promise(() => {}));
  });
  it('renders one h1 inside the main landmark', () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 1, name: /evidence dashboard/i }),
    ).toBeTruthy();
  });

  it('shows the sample data notice', () => {
    render(<App />);
    expect(screen.getByText(SAMPLE_DATA_NOTICE).getAttribute('role')).toBe('note');
  });

  it('renders the first page of sample clips', () => {
    render(<App />);
    const clips = screen.getByRole('region', { name: 'Evidence clips' });
    expect(within(clips).getAllByRole('listitem')).toHaveLength(6);
  });
});

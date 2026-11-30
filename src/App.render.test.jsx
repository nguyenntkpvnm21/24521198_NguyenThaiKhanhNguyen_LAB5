import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

vi.mock('./hooks/useAuth.js', () => ({
  default: () => ({
    user: null,
    ready: true,
    signIn: async () => {},
    signOut: async () => {},
  }),
}));
vi.mock('./hooks/useRealtimeRoom.js', () => ({ default: () => {} }));

const toggleRenders = vi.hoisted(() => vi.fn());

vi.mock('./components/ThemeToggle.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  const { memo } = await import('react');
  return {
    default: memo(function CountedToggle(props) {
      toggleRenders();
      return actual.default.type(props);
    }),
  };
});

describe('App render isolation', () => {
  beforeEach(() => {
    toggleRenders.mockClear();
    vi.stubGlobal('fetch', () => new Promise(() => {}));
  });

  it('does not re-render ThemeToggle when the page changes', () => {
    render(<App />);
    const before = toggleRenders.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(screen.getByText(/page 2 of 3/i)).toBeTruthy();
    expect(toggleRenders.mock.calls.length).toBe(before);
  });

  it('re-renders ThemeToggle when the theme changes', () => {
    render(<App />);
    const before = toggleRenders.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /light theme/i }));
    expect(toggleRenders.mock.calls.length).toBeGreaterThan(before);
  });
});
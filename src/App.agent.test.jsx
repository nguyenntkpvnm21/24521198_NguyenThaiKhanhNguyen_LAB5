import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

const { cleanupSpy, registerSpy } = vi.hoisted(() => {
  const cleanupSpy = vi.fn();
  return { cleanupSpy, registerSpy: vi.fn(() => cleanupSpy) };
});

vi.mock('./agent/webmcp.js', () => ({ registerWebMcpTools: registerSpy }));
vi.mock('./hooks/useAuth.js', () => ({
  default: () => ({
    user: null,
    ready: true,
    signIn: async () => {},
    signOut: async () => {},
  }),
}));
vi.mock('./hooks/useRealtimeRoom.js', () => ({ default: () => {} }));

describe('App agent tools', () => {
  beforeEach(() => {
    registerSpy.mockClear();
    cleanupSpy.mockClear();
    vi.stubGlobal('fetch', () => new Promise(() => {}));
  });

  it('registers all five WebMCP tools once on mount', () => {
    render(<App />);
    expect(registerSpy).toHaveBeenCalledTimes(1);
    const names = registerSpy.mock.calls[0][0].map((tool) => tool.name);
    expect(names).toEqual(['searchEvidenceClips', 'sendSupportMessage', 'queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal']);
  });

  it('removes the tools when the app unmounts', () => {
    const view = render(<App />);
    expect(cleanupSpy).not.toHaveBeenCalled();
    view.unmount();
    expect(cleanupSpy).toHaveBeenCalledTimes(1);
  });

  it('renders the consent dialog closed until an agent asks', () => {
    render(<App />);
    const dialog = document.querySelector('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog.hasAttribute('open')).toBe(false);
  });
});

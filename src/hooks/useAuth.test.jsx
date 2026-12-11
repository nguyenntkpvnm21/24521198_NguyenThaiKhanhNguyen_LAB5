import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useAuth from './useAuth.js';

const { observer, unsubscribe } = vi.hoisted(() => ({ observer: { callback: null }, unsubscribe: vi.fn() }));
vi.mock('firebase/auth', () => ({ onAuthStateChanged: (_auth, callback) => {
  observer.callback = callback;
  return unsubscribe;
} }));
vi.mock('../lib/firebase.js', () => ({ auth: {}, signInWithGoogle: vi.fn(), signOutUser: vi.fn() }));

describe('auth session generation', () => {
  it('retains logout/login transitions even when React batches the same UID into one render', () => {
    const view = renderHook(() => useAuth());
    expect(view.result.current.ready).toBe(false);
    act(() => observer.callback({ uid: 'A' }));
    const before = view.result.current.generation;
    expect(Number.isInteger(before)).toBe(true);
    const readSession = view.result.current.getSessionSnapshot;
    act(() => {
      observer.callback(null);
      expect(readSession().user).toBeNull();
      observer.callback({ uid: 'A' });
      expect(readSession().generation).toBe(before + 2);
    });
    expect(view.result.current.user.uid).toBe('A');
    expect(view.result.current.generation).toBe(before + 2);
    view.unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});

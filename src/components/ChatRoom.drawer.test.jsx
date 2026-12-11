import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import ChatRoom from './ChatRoom.jsx';

const { history, post } = vi.hoisted(() => ({ history: vi.fn(), post: vi.fn() }));
vi.mock('../lib/chatApi.js', () => ({ fetchMessages: history, postMessage: post }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ default: () => {} }));
vi.mock('../hooks/useAuth.js', () => ({ default: () => ({
  user: null, ready: true, generation: 1, signIn: vi.fn(), signOut: vi.fn(),
}) }));
const mount = () => render(<AppProvider><ChatRoom /></AppProvider>);
const toggle = () => screen.getByRole('button', { name: 'Toggle chat rooms' });

beforeEach(() => {
  history.mockReset().mockResolvedValue([]); post.mockReset();
});

describe('chat drawer interaction (layout is verified in real Chrome separately)', () => {
  it('links the toggle to the room navigation and updates disclosure state without reloading history', async () => {
    mount();
    await waitFor(() => expect(history).toHaveBeenCalledTimes(1));
    const button = toggle();
    const navigation = screen.getByRole('navigation', { name: 'Chat rooms' });
    expect(button.getAttribute('aria-controls')).toBe(navigation.id);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(navigation.getAttribute('data-open')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(navigation.getAttribute('data-open')).toBe('true');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(history).toHaveBeenCalledTimes(1);
    expect(post).not.toHaveBeenCalled();
  });

  it('selects B through the drawer, marks the active room and closes the disclosure', async () => {
    mount(); fireEvent.click(toggle());
    const room = screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' });
    fireEvent.click(room);
    expect(room.getAttribute('aria-pressed')).toBe('true');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    await waitFor(() => expect(history).toHaveBeenLastCalledWith('hen-ho-nhung-khong-yeu', expect.any(AbortSignal)));
    expect(post).not.toHaveBeenCalled();
  });

  it('closes on Escape from the room controls and returns focus to the toggle', () => {
    mount(); fireEvent.click(toggle());
    const room = screen.getByRole('button', { name: 'Community Appeal Hub' }); room.focus();
    expect(fireEvent.keyDown(room, { key: 'Escape' })).toBe(false);
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
  });

  it('includes the visible toggle label in its accessible name, both closed and open', () => {
    mount();
    const button = toggle();
    expect(button.getAttribute('aria-label').toLowerCase()).toContain(button.textContent.trim().toLowerCase());
    fireEvent.click(button);
    expect(button.getAttribute('aria-label').toLowerCase()).toContain(button.textContent.trim().toLowerCase());
  });
});

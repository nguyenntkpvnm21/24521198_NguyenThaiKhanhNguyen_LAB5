import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle from '../components/ThemeToggle.jsx';
import AppProvider from './AppProvider.jsx';
import { useAppDispatch, useAppState } from './appContexts.js';

let dispatchOnlyRenders = 0;

function DispatchOnly() {
  useAppDispatch();
  dispatchOnlyRenders += 1;
  return null;
}

function ThemeReader() {
  const { theme } = useAppState();
  return <p>{`theme:${theme}`}</p>;
}

function Harness() {
  const { theme } = useAppState();
  return (
    <>
      <ThemeReader />
      <ThemeToggle theme={theme} />
    </>
  );
}

beforeEach(() => {
  dispatchOnlyRenders = 0;
  delete document.documentElement.dataset.theme;
});

describe('AppProvider', () => {
  it('exposes the initial state to consumers', () => {
    render(
      <AppProvider>
        <ThemeReader />
      </AppProvider>,
    );
    expect(screen.getByText('theme:dark')).toBeTruthy();
  });

  it('syncs data-theme on the root element', () => {
    render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe('dark');
    const toggle = screen.getByRole('button', { name: 'Light theme' });
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('keeps dispatch-only consumers from re-rendering on state change', () => {
    render(
      <AppProvider>
        <DispatchOnly />
        <Harness />
      </AppProvider>,
    );
    expect(dispatchOnlyRenders).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Light theme' }));
    expect(screen.getByText('theme:light')).toBeTruthy();
    expect(dispatchOnlyRenders).toBe(1);
  });

  it('throws a clear error when used outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeReader />)).toThrow(/AppProvider/);
    spy.mockRestore();
  });
});

describe('ThemeToggle', () => {
  it('reflects the theme through aria-pressed', () => {
    render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );
    const toggle = screen.getByRole('button', { name: 'Light theme' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
  });
});
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AppProvider from './AppProvider.jsx';
import { useAppState } from './appContexts.js';

function Probe() {
  const { evidenceList, pageSize, theme } = useAppState();
  return <p>{`${evidenceList.length}|${pageSize}|${theme}`}</p>;
}

describe('AppProvider initialOverrides', () => {
  it('merges overrides over the default initial state', () => {
    render(
      <AppProvider
        initialOverrides={{ pageSize: 2, evidenceList: [{ _id: 'x' }] }}
      >
        <Probe />
      </AppProvider>,
    );
    expect(screen.getByText('1|2|dark')).toBeTruthy();
  });

  it('keeps the default state when no overrides are given', () => {
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    expect(screen.getByText('0|6|dark')).toBeTruthy();
  });
});
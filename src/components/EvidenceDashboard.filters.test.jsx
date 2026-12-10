import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import EvidenceDashboard from './EvidenceDashboard.jsx';

const clips = [
  { _id: 'a', title: 'Clip A', tag: 'player-a', stage: 'group', fps: 60, verticalRecoilDeg: 10, syncOffsetMs: 0 },
  { _id: 'b', title: 'Clip B', tag: 'player-b', stage: 'group', fps: 60, verticalRecoilDeg: 11, syncOffsetMs: 0 },
  { _id: 'c', title: 'Clip C', tag: 'player-a', stage: 'final', fps: 60, verticalRecoilDeg: 12, syncOffsetMs: 0 },
];

function renderDashboard() {
  render(
    <AppProvider initialOverrides={{ evidenceList: clips }}>
      <EvidenceDashboard />
    </AppProvider>,
  );
}

function press(groupName, optionName) {
  const group = screen.getByRole('group', { name: groupName });
  fireEvent.click(within(group).getByRole('button', { name: optionName }));
}

function cardCount() {
  const region = screen.getByRole('region', { name: 'Evidence clips' });
  return within(region).queryAllByRole('listitem').length;
}

describe('EvidenceDashboard filters', () => {
  it('shows every clip by default', () => {
    renderDashboard();
    expect(cardCount()).toBe(3);
  });

  it('filters by tag', () => {
    renderDashboard();
    press('Tag', 'player-a');
    expect(cardCount()).toBe(2);
  });

  it('combines tag and stage', () => {
    renderDashboard();
    press('Tag', 'player-a');
    press('Stage', 'final');
    expect(cardCount()).toBe(1);
  });

  it('shows an empty message when nothing matches and recovers with All', () => {
    renderDashboard();
    press('Tag', 'player-b');
    press('Stage', 'final');
    expect(cardCount()).toBe(0);
    expect(screen.getByText('No clips to show.')).toBeTruthy();
    press('Stage', 'All');
    expect(cardCount()).toBe(1);
  });
});

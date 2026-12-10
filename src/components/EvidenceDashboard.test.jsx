import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import EvidenceDashboard from './EvidenceDashboard.jsx';

function makeClips(count, tag = 'player-a') {
  return Array.from({ length: count }, (_, i) => ({
    _id: `${tag}-${i + 1}`,
    title: `${tag} clip ${i + 1}`,
    tag,
    stage: 'qualifier',
    fps: 60,
    verticalRecoilDeg: 1,
    syncOffsetMs: 0,
  }));
}

function renderDashboard(overrides) {
  return render(
    <AppProvider initialOverrides={overrides}>
      <EvidenceDashboard />
    </AppProvider>,
  );
}

describe('EvidenceDashboard', () => {
  it('shows only the first page of clips', () => {
    renderDashboard({ evidenceList: makeClips(5), pageSize: 2 });
    const clips = screen.getByRole('region', { name: 'Evidence clips' });
    expect(within(clips).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText(/page 1 of 3/i)).toBeTruthy();
  });

  it('moves to the next page through the reducer', () => {
    renderDashboard({ evidenceList: makeClips(5), pageSize: 2 });
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(screen.getByText(/page 2 of 3/i)).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'player-a clip 3' }),
    ).toBeTruthy();
  });

  it('filters by filterTag while rendering', () => {
    renderDashboard({
      evidenceList: [...makeClips(3, 'player-a'), ...makeClips(2, 'player-b')],
      filterTag: 'player-b',
    });
    const clips = screen.getByRole('region', { name: 'Evidence clips' });
    expect(within(clips).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('heading', { name: 'player-a clip 1' })).toBeNull();
  });

  it('shows the empty message when nothing matches', () => {
    renderDashboard({ evidenceList: makeClips(2), filterTag: 'nobody' });
    expect(screen.getByText('No clips to show.')).toBeTruthy();
  });
});

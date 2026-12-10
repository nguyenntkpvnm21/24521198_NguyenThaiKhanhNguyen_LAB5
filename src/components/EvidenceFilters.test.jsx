import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EvidenceFilters from './EvidenceFilters.jsx';

const clips = [
  { _id: 'a', tag: 'player-b', stage: 'group' },
  { _id: 'b', tag: 'player-a', stage: 'final' },
  { _id: 'c', tag: 'player-a', stage: 'group' },
];

function setup(props = {}) {
  const onTagChange = vi.fn();
  const onStageChange = vi.fn();
  render(
    <EvidenceFilters
      clips={clips}
      tag=""
      stage=""
      onTagChange={onTagChange}
      onStageChange={onStageChange}
      {...props}
    />,
  );
  return { onTagChange, onStageChange };
}

function buttonNames(groupName) {
  const group = screen.getByRole('group', { name: groupName });
  return within(group)
    .getAllByRole('button')
    .map((button) => button.textContent);
}

describe('EvidenceFilters', () => {
  it('lists All plus the sorted unique options in each group', () => {
    setup();
    expect(buttonNames('Tag')).toEqual(['All', 'player-a', 'player-b']);
    expect(buttonNames('Stage')).toEqual(['All', 'final', 'group']);
  });

  it('marks only the active option as pressed', () => {
    setup({ tag: 'player-a', stage: '' });
    const tagGroup = screen.getByRole('group', { name: 'Tag' });
    const stageGroup = screen.getByRole('group', { name: 'Stage' });
    const pressed = (group, name) =>
      within(group).getByRole('button', { name }).getAttribute('aria-pressed');
    expect(pressed(tagGroup, 'player-a')).toBe('true');
    expect(pressed(tagGroup, 'All')).toBe('false');
    expect(pressed(stageGroup, 'All')).toBe('true');
  });

  it('reports the chosen tag and stage, and All clears them', () => {
    const { onTagChange, onStageChange } = setup({ tag: 'player-a' });
    const tagGroup = screen.getByRole('group', { name: 'Tag' });
    const stageGroup = screen.getByRole('group', { name: 'Stage' });
    fireEvent.click(within(tagGroup).getByRole('button', { name: 'All' }));
    fireEvent.click(within(stageGroup).getByRole('button', { name: 'final' }));
    expect(onTagChange).toHaveBeenCalledWith('');
    expect(onStageChange).toHaveBeenCalledWith('final');
  });
});

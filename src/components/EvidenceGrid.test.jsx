import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EvidenceGrid from './EvidenceGrid.jsx';
import source from './EvidenceGrid.jsx?raw';

function makeClips(count) {
  return Array.from({ length: count }, (_, i) => ({
    _id: `clip-${i + 1}`,
    title: `Clip ${i + 1}`,
    tag: 'player-a',
    stage: 'qualifier',
    fps: 60,
    verticalRecoilDeg: 12.5,
    syncOffsetMs: 0,
  }));
}

describe('EvidenceGrid', () => {
  it('shows only the first six clips on page 1', () => {
    render(<EvidenceGrid clips={makeClips(14)} page={1} />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('heading', { level: 3, name: 'Clip 1' })).toBeTruthy();
    expect(screen.queryByText('Clip 7')).toBeNull();
  });

  it('shows the remaining two clips on page 3', () => {
    render(<EvidenceGrid clips={makeClips(14)} page={3} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText('Clip 14')).toBeTruthy();
  });

  it('shows the derived page label', () => {
    render(<EvidenceGrid clips={makeClips(14)} page={2} />);
    expect(screen.getByText('Page 2 of 3')).toBeTruthy();
  });

  it('clamps an out-of-range page', () => {
    render(<EvidenceGrid clips={makeClips(14)} page={99} />);
    expect(screen.getByText('Page 3 of 3')).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('shows an empty message when there are no clips', () => {
    render(<EvidenceGrid clips={[]} page={1} />);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(screen.getByText('No clips to show.')).toBeTruthy();
    expect(screen.getByText('Page 1 of 1')).toBeTruthy();
  });

  it('uses a default page size of 6', () => {
    render(<EvidenceGrid clips={makeClips(7)} page={1} />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByText('Page 1 of 2')).toBeTruthy();
  });

  it('asks for the neighbouring page through onPageChange', () => {
    const onPageChange = vi.fn();
    render(<EvidenceGrid clips={makeClips(14)} page={2} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it('disables Previous on the first page and Next on the last page', () => {
    const { rerender } = render(<EvidenceGrid clips={makeClips(14)} page={1} />);
    expect(screen.getByRole('button', { name: 'Previous page' }).disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(false);
    rerender(<EvidenceGrid clips={makeClips(14)} page={3} />);
    expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(true);
  });

  it('renders without React key warnings across pages', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(<EvidenceGrid clips={makeClips(14)} page={1} />);
    rerender(<EvidenceGrid clips={makeClips(14)} page={2} />);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('derives everything during render (no useEffect or useState)', () => {
    expect(source).not.toMatch(/useEffect|useState/);
  });
});
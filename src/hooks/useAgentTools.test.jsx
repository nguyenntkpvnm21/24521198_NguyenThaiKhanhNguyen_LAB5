import { render } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AppProvider from '../context/AppProvider.jsx';
import { useAppDispatch } from '../context/appContexts.js';
import useAgentTools from './useAgentTools.js';

const { cleanupSpy, registerSpy } = vi.hoisted(() => {
  const cleanupSpy = vi.fn();
  return { cleanupSpy, registerSpy: vi.fn(() => cleanupSpy) };
});

vi.mock('../agent/webmcp.js', () => ({ registerWebMcpTools: registerSpy }));

const clip = (id, title) => ({
  _id: id,
  title,
  tag: 'player-a',
  stage: 'practice',
  fps: 240,
  verticalRecoilDeg: 1,
  syncOffsetMs: 2,
});

function Harness() {
  useAgentTools();
  const dispatch = useAppDispatch();
  return (
    <section>
      <button type="button" onClick={() => dispatch({ type: 'SET_PAGE', payload: 2 })}>
        next
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_EVIDENCE', payload: [clip('new', 'New clip')] })}
      >
        replace
      </button>
    </section>
  );
}

const renderHarness = () =>
  render(
    <AppProvider initialOverrides={{ evidenceList: [clip('old', 'Old clip')] }}>
      <Harness />
    </AppProvider>,
  );

describe('useAgentTools', () => {
  beforeEach(() => {
    registerSpy.mockClear();
    cleanupSpy.mockClear();
  });

  it('registers the searchEvidenceClips tool once on mount', () => {
    renderHarness();
    expect(registerSpy).toHaveBeenCalledTimes(1);
    const tools = registerSpy.mock.calls[0][0];
    expect(tools.map((tool) => tool.name)).toEqual(['searchEvidenceClips']);
  });

  it('runs the cleanup on unmount', () => {
    const view = renderHarness();
    expect(cleanupSpy).not.toHaveBeenCalled();
    view.unmount();
    expect(cleanupSpy).toHaveBeenCalledTimes(1);
  });

  it('does not register again when state changes and still reads the latest clips', async () => {
    const view = renderHarness();
    fireEvent.click(view.getByText('next'));
    fireEvent.click(view.getByText('replace'));
    expect(registerSpy).toHaveBeenCalledTimes(1);
    const [tool] = registerSpy.mock.calls[0][0];
    const { clips } = await tool.execute({});
    expect(clips.map((item) => item._id)).toEqual(['new']);
  });
});
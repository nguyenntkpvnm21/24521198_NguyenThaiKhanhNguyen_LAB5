import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReelCard from './ReelCard.jsx';

const observers = [];

class FakeObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.observe = vi.fn();
    this.disconnect = vi.fn();
    observers.push(this);
  }
}

const reel = {
  _id: 'reel-1',
  title: 'Sample reel 1',
  videoUrl: '/videos/sample-1.mp4',
  fps: 60,
  verticalRecoilDeg: 12.4,
};

let play;
let pause;

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReelCard', () => {
  it('renders the title and a muted looping inline video', () => {
    const { container } = render(<ReelCard reel={reel} />);
    const video = container.querySelector('video');
    expect(screen.getByRole('heading', { name: 'Sample reel 1' })).toBeTruthy();
    expect(video.getAttribute('src')).toBe('/videos/sample-1.mp4');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.playsInline).toBe(true);
  });

  it('observes the video with a 0.75 threshold', () => {
    const { container } = render(<ReelCard reel={reel} />);
    expect(observers).toHaveLength(1);
    expect(observers[0].options).toEqual({ threshold: 0.75 });
    expect(observers[0].observe).toHaveBeenCalledWith(
      container.querySelector('video'),
    );
  });

  it('plays when visible and pauses when it leaves the viewport', () => {
    render(<ReelCard reel={reel} />);
    act(() => observers[0].callback([{ isIntersecting: true }]));
    expect(play).toHaveBeenCalledTimes(1);
    act(() => observers[0].callback([{ isIntersecting: false }]));
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('falls back to muted when autoplay is rejected', async () => {
    play.mockRejectedValue(new Error('NotAllowedError'));
    render(<ReelCard reel={reel} />);
    const sound = screen.getByRole('button', { name: /toggle sound/i });
    fireEvent.click(sound);
    expect(sound.getAttribute('aria-pressed')).toBe('true');
    await act(async () => {
      observers[0].callback([{ isIntersecting: true }]);
    });
    expect(sound.getAttribute('aria-pressed')).toBe('false');
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<ReelCard reel={reel} />);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalledTimes(1);
  });
});
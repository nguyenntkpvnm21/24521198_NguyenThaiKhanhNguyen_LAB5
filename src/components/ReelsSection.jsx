import { useEffect, useState } from 'react';
import { endorseReel, fetchReels } from '../lib/reelsApi.js';
import ReelsFeed from './ReelsFeed.jsx';

export default function ReelsSection() {
  const [state, setState] = useState({ reels: [], status: 'loading' });
  const [endorseFailed, setEndorseFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then((reels) => setState({ reels, status: 'ready' }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setState({ reels: [], status: 'error' });
        }
      });
    return () => controller.abort();
  }, []);

  async function handleEndorse(id) {
    try {
      const updated = await endorseReel(id);
      setEndorseFailed(false);
      setState((current) => ({
        ...current,
        reels: current.reels.map((reel) =>
          reel._id === id
            ? {
                ...reel,
                endorsements: Math.max(reel.endorsements, updated.endorsements),
              }
            : reel,
        ),
      }));
    } catch {
      setEndorseFailed(true);
    }
  }

  if (state.status === 'loading') {
    return <p role="status">Loading reels...</p>;
  }
  if (state.status === 'error') {
    return <p role="alert">Could not load reels. Is the API running?</p>;
  }
  return (
    <>
      {endorseFailed ? <p role="alert">Could not save the endorsement.</p> : null}
      <ReelsFeed reels={state.reels} onEndorse={handleEndorse} />
    </>
  );
}
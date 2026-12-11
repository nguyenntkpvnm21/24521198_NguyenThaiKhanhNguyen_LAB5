import { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth.js';
import { endorseReel, fetchReels } from '../lib/reelsApi.js';
import ReelsFeed from './ReelsFeed.jsx';
import Hw2DemoPanel from './Hw2DemoPanel.jsx';

function noticeFor(error) {
  if (error.status === 409) {
    return { role: 'status', text: 'You already endorsed this reel.' };
  }
  if (error.status === 401) {
    return {
      role: 'alert',
      text: 'Your session expired. Sign in again to endorse.',
    };
  }
  return { role: 'alert', text: 'Could not save the endorsement.' };
}

export default function ReelsSection({ executeHw2Tool }) {
  const { user, ready, generation } = useAuth();
  const [state, setState] = useState({ reels: [], status: 'loading' });
  const [notice, setNotice] = useState(null);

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
    if (!user) {
      setNotice({ role: 'status', text: 'Sign in to endorse a reel.' });
      return;
    }
    try {
      const token = await user.getIdToken();
      const updated = await endorseReel(id, token);
      setNotice(null);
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
    } catch (error) {
      setNotice(noticeFor(error));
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
      {notice ? <p role={notice.role}>{notice.text}</p> : null}
      <ReelsFeed reels={state.reels} onEndorse={handleEndorse} />
      {executeHw2Tool && (
        <Hw2DemoPanel
          key={`${user?.uid ?? ''}:${ready}:${generation}`}
          reels={state.reels}
          executeTool={executeHw2Tool}
        />
      )}
    </>
  );
}

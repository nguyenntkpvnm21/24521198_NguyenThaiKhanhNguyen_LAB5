import { useEffect, useRef, useState } from 'react';
import { SIMULATION_LABEL } from '../lib/draftContract.js';
import styles from './Hw2DemoPanel.module.css';

export default function Hw2DemoPanel({ reels, executeTool }) {
  const [reelId, setReelId] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [telemetry, setTelemetry] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const activeRef = useRef(null);

  useEffect(() => () => {
    activeRef.current?.abort();
    activeRef.current = null;
  }, []);

  function selectReel(event) {
    activeRef.current?.abort();
    activeRef.current = null;
    setReelId(event.target.value);
    setTelemetry(null);
    setTimeline(null);
    setBusy(null);
    setError(null);
    setNotice('');
  }

  async function run(name, input) {
    activeRef.current?.abort();
    const controller = new AbortController();
    activeRef.current = controller;
    setBusy(name);
    setError(null);
    setNotice('');
    try {
      const result = await executeTool(name, input, { signal: controller.signal });
      if (controller.signal.aborted || activeRef.current !== controller) return;
      if (result.status === 'ok') {
        if (name === 'queryEvidenceTelemetry') setTelemetry(result.data);
        else setTimeline(result.data);
      } else if (result.status === 'staged') {
        // The existing owner-filtered draft view renders the approved payload.
        setNotice('Draft staged locally.');
      } else if (result.status === 'cancelled') {
        setNotice(name === 'draftCommunityAppeal' ? 'Draft request cancelled.' : 'Read cancelled.');
      } else if (result.status === 'error') {
        // Draft API errors already appear in AppShell, including native calls.
        // Local validation/auth errors need a notice here as well.
        if (name !== 'draftCommunityAppeal' || ['INVALID_INPUT', 'UNAUTHENTICATED'].includes(result.error.code)) {
          setError(result.error);
        }
      }
    } catch {
      if (!controller.signal.aborted && activeRef.current === controller) {
        setError({ message: 'Could not complete this request.' });
      }
    } finally {
      if (activeRef.current === controller) {
        activeRef.current = null;
        if (!controller.signal.aborted) setBusy(null);
      }
    }
  }

  const disabled = !reelId || busy !== null;
  return (
    <section aria-labelledby="hw2-demo-heading" className={styles.panel}>
      <h2 id="hw2-demo-heading">HW2 evidence tools</h2>
      <p role="note">{SIMULATION_LABEL}</p>
      <label htmlFor="hw2-reel">MongoDB reel</label>
      <select id="hw2-reel" value={reelId} onChange={selectReel}>
        <option value="">Choose a reel</option>
        {reels.map((reel) => <option key={reel._id} value={reel._id}>{reel.title} — {reel._id}</option>)}
      </select>
      {reelId && <p>Selected reel ID: {reelId}</p>}
      <nav aria-label="HW2 read actions" className={styles.actions}>
        <button type="button" disabled={disabled} onClick={() => run('queryEvidenceTelemetry', { reelId })}>View telemetry</button>
        <button type="button" disabled={disabled} onClick={() => run('compareBanTimeline', { reelId })}>Compare timeline</button>
      </nav>
      {busy && <p role="status">{busy === 'draftCommunityAppeal' ? 'Waiting for draft approval or verification…' : 'Reading simulated data…'}</p>}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error.message}{error.retryAfterMs ? ` Try again after ${Math.ceil(error.retryAfterMs / 1000)} seconds.` : ''}</p>}

      {telemetry && (
        <section aria-labelledby="hw2-telemetry-heading" className={styles.results}>
          <h3 id="hw2-telemetry-heading">Telemetry and FPS statistics</h3>
          <p>{telemetry.simulationLabel}</p>
          <dl>
            <dt>Scalar FPS</dt><dd>{telemetry.fps}</dd>
            <dt>FPS status</dt><dd>{telemetry.fpsStatus}</dd>
            <dt>Vertical recoil</dt><dd>{telemetry.verticalRecoilDeg}°</dd>
            <dt>Sync offset</dt><dd>{telemetry.syncOffsetMs} ms</dd>
            <dt>Sample count</dt><dd>{telemetry.sampleCount}</dd>
            {telemetry.stability.available && <>
              <dt>Min FPS</dt><dd>{telemetry.stability.minFps}</dd>
              <dt>Max FPS</dt><dd>{telemetry.stability.maxFps}</dd>
              <dt>Mean FPS</dt><dd>{telemetry.stability.meanFps}</dd>
              <dt>Range FPS</dt><dd>{telemetry.stability.rangeFps}</dd>
            </>}
          </dl>
          {!telemetry.stability.available && <p>Insufficient FPS samples for statistics. The scalar value is a snapshot.</p>}
          <p>Simulated FPS statistics do not measure frame-interval jitter or authenticate video quality.</p>
        </section>
      )}
      {timeline && (
        <section aria-labelledby="hw2-timeline-heading" className={styles.results}>
          <h3 id="hw2-timeline-heading">Simulated timeline comparison</h3>
          <p>{timeline.simulationLabel}</p>
          <dl>
            <dt>Relation</dt><dd>{timeline.relation}</dd>
            <dt>Delta from start</dt><dd>{timeline.deltaFromStartMs} ms</dd>
            <dt>Ban at (UTC)</dt><dd><time dateTime={timeline.banAt}>{timeline.banAt}</time></dd>
            <dt>Handcam start (UTC)</dt><dd><time dateTime={timeline.handcamStartAt}>{timeline.handcamStartAt}</time></dd>
            <dt>Handcam end (UTC)</dt><dd><time dateTime={timeline.handcamEndAt}>{timeline.handcamEndAt}</time></dd>
          </dl>
          <p>Fictional event times do not prove anything about real footage or people.</p>
        </section>
      )}

      <form className={styles.form} onSubmit={(event) => {
        event.preventDefault();
        run('draftCommunityAppeal', { reelId, title, body });
      }}>
        <h3>Request a local appeal draft</h3>
        <p>Sign in with Google in the Evidence discussion section first. Review the exact preview before confirming one verification read and a local draft. Nothing will be posted.</p>
        <label htmlFor="hw2-title">Appeal title</label>
        <input id="hw2-title" required value={title} onChange={(event) => setTitle(event.target.value)} aria-describedby="hw2-draft-limits" />
        <label htmlFor="hw2-body">Appeal body</label>
        <textarea id="hw2-body" required value={body} onChange={(event) => setBody(event.target.value)} aria-describedby="hw2-draft-limits" />
        <p id="hw2-draft-limits">Title: 1–120 characters. Body: 1–4000 characters. {SIMULATION_LABEL}</p>
        <button type="submit" disabled={disabled}>Request local draft</button>
      </form>
    </section>
  );
}

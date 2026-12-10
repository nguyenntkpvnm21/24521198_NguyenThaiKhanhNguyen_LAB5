import { useEffect, useRef, useState } from 'react';
import styles from './Reels.module.css';
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx';

export default function ReelCard({ reel, onEndorse }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry.isIntersecting) {
          video.play().catch(() => setMuted(true));
        } else {
          video.pause();
        }
      },
      { threshold: 0.75 },
    );
    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  return (
    <article className={styles.reel}>
      <video
        ref={videoRef}
        className={styles.video}
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-label={reel.title}
      />
      <footer className={styles.caption}>
        <h3 className={styles.title}>{reel.title}</h3>
        <RecoilTelemetryHud
          telemetry={{
            fps: reel.fps,
            verticalRecoilDeg: reel.verticalRecoilDeg,
            syncOffsetMs: reel.syncOffsetMs,
          }}
        />
        {onEndorse ? (
          <>
            <p className={styles.meta}>{`Endorsements: ${reel.endorsements}`}</p>
            <button
              type="button"
              className={styles.sound}
              aria-label={`Endorse reel ${reel.title}`}
              onClick={() => onEndorse(reel._id)}
            >
              Endorse
            </button>
          </>
        ) : null}
        <button
          type="button"
          className={styles.sound}
          aria-pressed={!muted}
          aria-label="Toggle sound"
          onClick={() => setMuted((current) => !current)}
        >
          Sound
        </button>
      </footer>
    </article>
  );
}

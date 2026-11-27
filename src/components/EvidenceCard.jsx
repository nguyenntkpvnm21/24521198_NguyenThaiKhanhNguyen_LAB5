import styles from './EvidenceCard.module.css';

export default function EvidenceCard({ clip }) {
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{clip.title}</h3>
      <p className={styles.tag}>{`${clip.tag} / ${clip.stage}`}</p>
      <dl className={styles.meta}>
        <dt>FPS</dt>
        <dd>{clip.fps.toFixed(1)}</dd>
        <dt>Vertical recoil</dt>
        <dd>{`${clip.verticalRecoilDeg}°`}</dd>
        <dt>Sync offset</dt>
        <dd>{`${clip.syncOffsetMs} ms`}</dd>
      </dl>
    </article>
  );
}
import styles from './AppealDraft.module.css';

export default function AppealDraft({ draft }) {
  if (!draft) return null;
  return (
    <section aria-labelledby="appeal-draft-heading" className={styles.draft}>
      <h2 id="appeal-draft-heading">Community appeal draft</h2>
      <p role="status">Draft staged locally. Nothing was posted.</p>
      <p>{draft.simulationLabel}</p>
      <dl><dt>Reel ID</dt><dd>{draft.reelId}</dd></dl>
      <h3 className={styles.text}>{draft.title}</h3>
      <p className={styles.text}>{draft.body}</p>
    </section>
  );
}

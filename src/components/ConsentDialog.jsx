import { useEffect, useRef } from 'react';
import styles from './ConsentDialog.module.css';

export default function ConsentDialog({ request = null, onAnswer }) {
  const dialogRef = useRef(null);
  const isOpen = request !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return undefined;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="consent-heading"
      onCancel={(event) => {
        event.preventDefault();
        onAnswer(false);
      }}
    >
      {isOpen && (
        <>
          <h2 id="consent-heading">Confirm public message</h2>
          <p>An AI agent wants to post this message to the Evidence discussion room:</p>
          <blockquote className={styles.text}>{request.text}</blockquote>
          <footer className={styles.actions}>
            <button type="button" className={styles.button} onClick={() => onAnswer(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.confirm}`}
              onClick={() => onAnswer(true)}
            >
              Post message
            </button>
          </footer>
        </>
      )}
    </dialog>
  );
}
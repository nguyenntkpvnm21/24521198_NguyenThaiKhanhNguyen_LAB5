import { useEffect, useRef } from 'react';
import styles from './ConsentDialog.module.css';
import { SIMULATION_LABEL } from '../lib/draftContract.js';

export default function ConsentDialog({ request = null, onAnswer }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const isOpen = request !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      cancelRef.current?.focus();
    } else if (dialog.open) dialog.close();
  }, [isOpen, request?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  const isDraft = request?.kind === 'draft';

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="consent-heading"
      aria-describedby={isOpen ? 'consent-operation' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onAnswer(false);
      }}
      onClose={(event) => {
        // A queued close event from the previous preview must not cancel a
        // replacement that has already opened this same dialog element.
        if (request && !event.currentTarget.open) onAnswer(false);
      }}
    >
      {isOpen && (
        <>
          <h2 id="consent-heading">{isDraft ? 'Confirm local appeal draft' : 'Confirm public message'}</h2>
          {isDraft ? (
            <>
              <p id="consent-operation">Verify this reel with one API read, then stage a local draft; nothing will be posted.</p>
              <p>{request.draft.simulationLabel}</p>
              <dl className={styles.details}>
                <dt>Reel ID</dt><dd>{request.draft.reelId}</dd>
                <dt>Title</dt><dd>{request.draft.title}</dd>
                <dt>Body</dt><dd>{request.draft.body}</dd>
              </dl>
            </>
          ) : (
            <>
              <p id="consent-operation">An AI agent wants to post this public message to:</p>
              <dl className={styles.details}>
                <dt>Room</dt><dd>{request.roomName ?? 'Community Appeal Hub'}</dd>
                <dt>Room ID</dt><dd>{request.roomId ?? 'evidence-discussion'}</dd>
              </dl>
              <p>{SIMULATION_LABEL}</p>
              <blockquote className={styles.text}>{request.text}</blockquote>
            </>
          )}
          <footer className={styles.actions}>
            <button ref={cancelRef} type="button" className={styles.button} onClick={() => onAnswer(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.confirm}`}
              onClick={() => onAnswer(true)}
            >
              {isDraft ? 'Confirm' : 'Post message'}
            </button>
          </footer>
        </>
      )}
    </dialog>
  );
}

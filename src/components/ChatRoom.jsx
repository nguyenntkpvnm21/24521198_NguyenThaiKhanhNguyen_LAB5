import { useEffect, useState } from 'react';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import useAuth from '../hooks/useAuth.js';
import useRealtimeRoom from '../hooks/useRealtimeRoom.js';
import { fetchMessages, postMessage } from '../lib/chatApi.js';
import styles from './Chat.module.css';

export default function ChatRoom() {
  const { activeRoom, messages } = useAppState();
  const dispatch = useAppDispatch();
  const { user, ready, signIn, signOut } = useAuth();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useRealtimeRoom(activeRoom);

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(activeRoom, controller.signal)
      .then((history) => dispatch({ type: 'SET_MESSAGES', payload: history }))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      });
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!user || !text) return;
    setSending(true);
    setError('');
    try {
      const token = await user.getIdToken();
      await postMessage(activeRoom, text, token);
      setDraft('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="chat-heading" className={styles.chat}>
      <h2 id="chat-heading">Evidence discussion</h2>
      <p>{user ? `Signed in as ${user.displayName ?? 'unknown user'}` : 'Sign in to send messages.'}</p>
      {ready &&
        (user ? (
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => signIn().catch((err) => setError(err.message))}
          >
            Sign in with Google
          </button>
        ))}
      <ul aria-label="Chat messages" aria-live="polite" className={styles.messages}>
        {messages.map((m) => (
          <li key={m._id} className={styles.message}>
            <strong>{m.senderName}</strong> <span>{m.text}</span>
          </li>
        ))}
      </ul>
      {messages.length === 0 && <p>No messages yet.</p>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="chat-input">Message</label>
        <input
          id="chat-input"
          type="text"
          value={draft}
          maxLength={500}
          disabled={!user}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" disabled={!user || sending || draft.trim() === ''}>
          Send
        </button>
      </form>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  );
}
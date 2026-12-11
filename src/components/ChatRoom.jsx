import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppState } from '../context/appContexts.js';
import useAuth from '../hooks/useAuth.js';
import useRealtimeRoom from '../hooks/useRealtimeRoom.js';
import { fetchMessages, postMessage } from '../lib/chatApi.js';
import { CHAT_ROOMS, getChatRoom, isMessageForRoom } from '../lib/chatRooms.js';
import { SIMULATION_LABEL } from '../lib/draftContract.js';
import styles from './Chat.module.css';

function RoomConversation({ roomId, roomGeneration }) {
  const { messages } = useAppState();
  const dispatch = useAppDispatch();
  const { user, ready, generation, getSessionSnapshot, signIn, signOut } = useAuth();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const mounted = useRef(false);
  const pendingSend = useRef(null);
  const session = useRef({ user, ready, generation, getSessionSnapshot });

  useRealtimeRoom(roomId);

  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      pendingSend.current?.controller.abort();
    };
  }, []);

  useLayoutEffect(() => {
    const previous = session.current;
    session.current = { user, ready, generation, getSessionSnapshot };
    if (previous.user?.uid !== user?.uid || previous.ready !== ready || previous.generation !== generation) {
      pendingSend.current?.controller.abort();
      pendingSend.current = null;
      setDraft(''); setSending(false); setError('');
    }
  }, [user, ready, generation, getSessionSnapshot]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchMessages(roomId, controller.signal)
      .then((history) => {
        if (!active || !mounted.current || controller.signal.aborted) return;
        if (!Array.isArray(history) || !history.every(message => isMessageForRoom(message, roomId))) {
          setError('Could not load history for this room.');
          return;
        }
        dispatch({ type: 'SET_MESSAGES', payload: history, meta: { roomId, roomGeneration } });
      })
      .catch((err) => {
        if (active && mounted.current && !controller.signal.aborted && err.name !== 'AbortError') setError(err.message);
      });
    return () => { active = false; controller.abort(); };
  }, [roomId, roomGeneration, dispatch]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    const readSession = () => session.current.getSessionSnapshot?.() ?? session.current;
    const origin = readSession();
    if (!origin.ready || !origin.user || !text || pendingSend.current) return;
    const flow = { controller: new AbortController() };
    pendingSend.current = flow;
    const isCurrent = () => {
      const now = readSession();
      const sameUser = origin.user.uid === undefined ? now.user === origin.user : now.user?.uid === origin.user.uid;
      return mounted.current && pendingSend.current === flow && !flow.controller.signal.aborted
        && now.ready && sameUser && now.generation === origin.generation;
    };
    setSending(true);
    setError('');
    try {
      const token = await origin.user.getIdToken();
      if (!isCurrent()) return;
      await postMessage(roomId, text, token, flow.controller.signal);
      if (isCurrent()) setDraft('');
    } catch (err) {
      if (isCurrent()) setError(err.message);
    } finally {
      if (isCurrent()) { pendingSend.current = null; setSending(false); }
    }
  }

  return (
    <>
      <p>{user ? `Signed in as ${user.displayName ?? 'unknown user'}` : 'Sign in to send messages.'}</p>
      {ready &&
        (user ? (
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => signIn().catch((err) => { if (mounted.current) setError(err.message); })}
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
          disabled={!ready || !user}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" disabled={!ready || !user || sending || draft.trim() === ''}>
          Send
        </button>
      </form>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </>
  );
}

export default function ChatRoom() {
  const { activeRoom, roomGeneration } = useAppState();
  const dispatch = useAppDispatch();
  return (
    <section aria-labelledby="chat-heading" className={styles.chat}>
      <h2 id="chat-heading">Evidence discussion</h2>
      <p role="note">{SIMULATION_LABEL}</p>
      <nav aria-label="Chat rooms">
        {CHAT_ROOMS.map(room => (
          <button key={room.id} type="button" aria-pressed={activeRoom === room.id}
            onClick={() => dispatch({ type: 'SET_ROOM', payload: room.id })}>{room.name}</button>
        ))}
      </nav>
      <p>Active room: {getChatRoom(activeRoom)?.name} ({activeRoom})</p>
      {/* Reset the conversation lifetime, including a batched A -> B -> A. */}
      <RoomConversation key={roomGeneration} roomId={activeRoom} roomGeneration={roomGeneration} />
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from '../lib/firebase.js';

export default function useAuth() {
  const [state, setState] = useState({ user: null, ready: false, generation: 0 });
  const sessionRef = useRef(state);

  useEffect(() => onAuthStateChanged(auth, (user) => {
    const previous = sessionRef.current;
    const next = {
      user, ready: true,
      generation: previous.generation + (!previous.ready || previous.user?.uid !== user?.uid ? 1 : 0),
    };
    // Publish every callback synchronously, retaining batched logout/login events.
    // An awaiting tool can check authority before React commits the new UI.
    sessionRef.current = next;
    setState(next);
  }), []);
  const getSessionSnapshot = useCallback(() => sessionRef.current, []);

  return { ...state, getSessionSnapshot, signIn: signInWithGoogle, signOut: signOutUser };
}

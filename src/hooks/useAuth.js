import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from '../lib/firebase.js';

export default function useAuth() {
  const [state, setState] = useState({ user: null, ready: false });

  useEffect(() => onAuthStateChanged(auth, (user) => setState({ user, ready: true })), []);

  return { ...state, signIn: signInWithGoogle, signOut: signOutUser };
}
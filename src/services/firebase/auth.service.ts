import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firebaseAuth, firestoreDb } from './firebase';
import type { UserProfile } from '@/types';

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  if (!firebaseAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, callback);
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  if (!firebaseAuth) {
    throw new Error('Firebase Authentication is not configured. Check your .env file.');
  }
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  if (displayName.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }
  if (firestoreDb) {
    const profile: UserProfile = {
      uid: credential.user.uid,
      email: credential.user.email ?? email,
      displayName: displayName.trim() || email.split('@')[0],
      workspaceId: null,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(firestoreDb, 'users', credential.user.uid), profile, { merge: true });
  }
  return credential.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  if (!firebaseAuth) {
    throw new Error('Firebase Authentication is not configured. Check your .env file.');
  }
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  if (!firebaseAuth) return;
  await firebaseSignOut(firebaseAuth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firestoreDb) return null;
  const snap = await getDoc(doc(firestoreDb, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

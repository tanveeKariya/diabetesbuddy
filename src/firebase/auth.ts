import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './config';
import type { UserProfile } from '../utils/types';
import { FIRESTORE_COLLECTIONS } from '../utils/constants';

// ─── Auth Service ──────────────────────────────────────────────────────────────

export const authService = {
  async registerWithEmail(
    email: string,
    password: string,
    displayName: string,
  ): Promise<UserProfile> {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });

    const profile = await createUserProfile(credential.user, { displayName });
    return profile;
  },

  async loginWithEmail(email: string, password: string): Promise<UserProfile> {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await getUserProfile(credential.user.uid);
    if (!profile) throw new Error('User profile not found');
    return profile;
  },

  async loginWithGoogle(idToken: string): Promise<UserProfile> {
    const googleCredential = GoogleAuthProvider.credential(idToken);
    const credential = await signInWithCredential(auth, googleCredential);

    let profile = await getUserProfile(credential.user.uid);
    if (!profile) {
      profile = await createUserProfile(credential.user, {});
    }
    return profile;
  },

  async sendPasswordReset(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  getCurrentUser(): User | null {
    return auth.currentUser;
  },
};

// ─── User Profile Service ─────────────────────────────────────────────────────

export async function createUserProfile(
  user: User,
  extra: Partial<UserProfile>,
): Promise<UserProfile> {
  const now = new Date().toISOString();
  const profile: UserProfile = {
    uid: user.uid,
    email: user.email!,
    displayName: extra.displayName || user.displayName || 'User',
    photoURL: user.photoURL || undefined,
    targetGlucoseMin: 70,
    targetGlucoseMax: 180,
    createdAt: now,
    updatedAt: now,
    ...extra,
  };

  await setDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, user.uid), profile);
  return profile;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>,
): Promise<void> {
  await updateDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

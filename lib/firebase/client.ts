'use client';

import {getApp, getApps, initializeApp, type FirebaseApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import {getStorage, type FirebaseStorage} from 'firebase/storage';
import firebaseConfigJson from '@/firebase-applet-config.json';

export const BOOTSTRAP_ADMIN_EMAIL = 'junestudioimagineai@gmail.com';

const firebaseConfig = {
  apiKey:
    firebaseConfigJson.apiKey ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    '',
  authDomain:
    firebaseConfigJson.authDomain ||
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    '',
  projectId:
    firebaseConfigJson.projectId ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    '',
  storageBucket:
    firebaseConfigJson.storageBucket ||
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    '',
  messagingSenderId:
    firebaseConfigJson.messagingSenderId ||
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    '',
  appId:
    firebaseConfigJson.appId ||
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    '',
  firestoreDatabaseId:
    firebaseConfigJson.firestoreDatabaseId ||
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ||
    '(default)',
};

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// CRITICAL: Pass firestoreDatabaseId explicitly — never rely on '(default)'.
export const db: Firestore = getFirestore(
  firebaseApp,
  firebaseConfig.firestoreDatabaseId
);

export const auth: Auth = getAuth(firebaseApp);
export const storage: FirebaseStorage = getStorage(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({prompt: 'select_account'});

let connectionCheckPromise: Promise<boolean> | null = null;

export async function testConnection(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  if (connectionCheckPromise) return connectionCheckPromise;

  connectionCheckPromise = (async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return true;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('the client is offline')
      ) {
        console.error('Please check your Firebase configuration.');
      }
      return false;
    }
  })();

  return connectionCheckPromise;
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function logOutFirebase() {
  return signOut(auth);
}

export {firebaseConfig};

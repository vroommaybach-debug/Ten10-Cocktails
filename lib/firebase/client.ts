'use client';

import {getApp, getApps, initializeApp, type FirebaseApp} from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import {getStorage, type FirebaseStorage} from 'firebase/storage';
import firebaseAppletConfig from '@/firebase-applet-config.json';

export const BOOTSTRAP_ADMIN_EMAIL = 'junestudioimagineai@gmail.com';

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    firebaseAppletConfig.apiKey ||
    '',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    firebaseAppletConfig.authDomain ||
    '',
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    firebaseAppletConfig.projectId ||
    '',
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    firebaseAppletConfig.storageBucket ||
    '',
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    firebaseAppletConfig.messagingSenderId ||
    '',
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    firebaseAppletConfig.appId ||
    '',
  firestoreDatabaseId:
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ||
    firebaseAppletConfig.firestoreDatabaseId ||
    '(default)',
};

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

function createFirestoreClient(app: FirebaseApp, databaseId: string): Firestore {
  if (typeof window === 'undefined') {
    return getFirestore(app, databaseId);
  }
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: {timeoutSeconds: 10},
      },
      databaseId
    );
  } catch {
    return getFirestore(app, databaseId);
  }
}

// CRITICAL: Pass firestoreDatabaseId explicitly — never rely on '(default)'.
export const db: Firestore = createFirestoreClient(
  firebaseApp,
  firebaseConfig.firestoreDatabaseId
);

export const auth: Auth = getAuth(firebaseApp);
export const storage: FirebaseStorage = getStorage(firebaseApp);

let connectionCheckPromise: Promise<boolean> | null = null;

export async function testConnection(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    console.error('Please check your Firebase configuration.');
    return false;
  }
  if (connectionCheckPromise) return connectionCheckPromise;

  connectionCheckPromise = (async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return true;
    } catch (error) {
      connectionCheckPromise = null;
      if (
        error instanceof Error &&
        error.message.includes('the client is offline') &&
        (typeof navigator === 'undefined' || navigator.onLine !== false)
      ) {
        console.error('Please check your Firebase configuration.');
      }
      return false;
    }
  })();

  return connectionCheckPromise;
}

export async function signInWithEmailPassword(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmailPassword(
  email: string,
  password: string
) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  if (credential.user && !credential.user.emailVerified) {
    await sendEmailVerification(credential.user);
  }
  return credential;
}

export async function sendCurrentUserEmailVerification() {
  if (!auth.currentUser) {
    throw new Error('Sign in with your email and password first.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function sendPasswordResetForEmail(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logOutFirebase() {
  return signOut(auth);
}

export {firebaseConfig};

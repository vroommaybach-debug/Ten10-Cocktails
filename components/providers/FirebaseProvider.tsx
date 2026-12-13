'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {doc, getDoc} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  logOutFirebase,
  signInWithGoogle,
  testConnection,
} from '@/lib/firebase/client';
import {handleFirestoreError, OperationType} from '@/lib/firebase/errors';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  connectionOk: boolean | null;
  signInWithGoogle: typeof signInWithGoogle;
  signOut: typeof logOutFirebase;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  adminChecked: false,
  connectionOk: null,
  signInWithGoogle,
  signOut: logOutFirebase,
});

export function FirebaseProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [connectionOk, setConnectionOk] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void testConnection().then((ok) => {
      if (active) setConnectionOk(ok);
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }

      const normalizedEmail = nextUser.email?.toLowerCase() ?? '';
      if (
        nextUser.emailVerified &&
        normalizedEmail === BOOTSTRAP_ADMIN_EMAIL
      ) {
        setIsAdmin(true);
        setAdminChecked(true);
        return;
      }

      const adminPath = `admins/${nextUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'admins', nextUser.uid));
        if (active) {
          setIsAdmin(nextUser.emailVerified && snap.exists());
          setAdminChecked(true);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, adminPath);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecked,
        connectionOk,
        signInWithGoogle,
        signOut: logOutFirebase,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  return useContext(FirebaseContext);
}

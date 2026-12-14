'use client';

import {
  createContext,
  useCallback,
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
  registerWithEmailPassword,
  sendCurrentUserEmailVerification,
  sendPasswordResetForEmail,
  signInWithEmailPassword,
  testConnection,
} from '@/lib/firebase/client';
import {handleFirestoreError, OperationType} from '@/lib/firebase/errors';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  connectionOk: boolean | null;
  signInWithEmailPassword: typeof signInWithEmailPassword;
  registerWithEmailPassword: typeof registerWithEmailPassword;
  sendVerificationEmail: typeof sendCurrentUserEmailVerification;
  sendPasswordReset: typeof sendPasswordResetForEmail;
  refreshAdminStatus: () => Promise<boolean>;
  signOut: typeof logOutFirebase;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  adminChecked: false,
  connectionOk: null,
  signInWithEmailPassword,
  registerWithEmailPassword,
  sendVerificationEmail: sendCurrentUserEmailVerification,
  sendPasswordReset: sendPasswordResetForEmail,
  refreshAdminStatus: async () => false,
  signOut: logOutFirebase,
});

async function evaluateUserAdminStatus(nextUser: User | null): Promise<boolean> {
  if (!nextUser) return false;
  const normalizedEmail = nextUser.email?.toLowerCase() ?? '';
  if (nextUser.emailVerified && normalizedEmail === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  const adminPath = `admins/${nextUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', nextUser.uid));
    return Boolean(nextUser.emailVerified && snap.exists());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, adminPath);
  }
}

export function FirebaseProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [connectionOk, setConnectionOk] = useState<boolean | null>(null);

  const refreshAdminStatus = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      setIsAdmin(false);
      setAdminChecked(true);
      return false;
    }
    await current.reload();
    await current.getIdToken(true);
    const updatedUser = auth.currentUser;
    setUser(updatedUser);
    const ok = await evaluateUserAdminStatus(updatedUser);
    setIsAdmin(ok);
    setAdminChecked(true);
    return ok;
  }, []);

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

      try {
        const ok = await evaluateUserAdminStatus(nextUser);
        if (active) {
          setIsAdmin(ok);
          setAdminChecked(true);
        }
      } catch {
        if (active) {
          setIsAdmin(false);
          setAdminChecked(true);
        }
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
        signInWithEmailPassword,
        registerWithEmailPassword,
        sendVerificationEmail: sendCurrentUserEmailVerification,
        sendPasswordReset: sendPasswordResetForEmail,
        refreshAdminStatus,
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

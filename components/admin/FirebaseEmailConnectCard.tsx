'use client';

import {useState, type FormEvent} from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {useFirebase} from '@/components/providers/FirebaseProvider';
import {BOOTSTRAP_ADMIN_EMAIL} from '@/lib/firebase/client';

function mapFirebaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Incorrect email or password for this Firebase account.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'No Firebase user exists for this email yet. Switch to "Create Account" below.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account already exists with this email. Sign in with your password instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Firebase password must be at least 6 characters.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return raw;
}

export function FirebaseEmailConnectCard({
  compact = false,
  onConnected,
}: {
  compact?: boolean;
  onConnected?: () => void;
}) {
  const {
    user,
    isAdmin,
    signInWithEmailPassword,
    registerWithEmailPassword,
    sendVerificationEmail,
    sendPasswordReset,
    refreshAdminStatus,
    signOut,
  } = useFirebase();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailPassword(email, password);
        setPassword('');
        onConnected?.();
      } else {
        await registerWithEmailPassword(email, password);
        setPassword('');
        setInfo(
          'Account created and verification email sent. Check your inbox and click "Refresh Status" below.'
        );
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendVerification = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await sendVerificationEmail();
      setInfo(
        'Verification email sent! Open your inbox, confirm the link, then click "I Verified — Refresh".'
      );
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const ok = await refreshAdminStatus();
      if (ok) {
        onConnected?.();
      } else {
        setInfo(
          'Email is not verified yet or UID has not been added to the admin allowlist.'
        );
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Enter your operator email address first to receive a reset link.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordReset(email);
      setInfo(`Password reset link sent to ${email.trim()}.`);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  if (user && isAdmin) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green/35 bg-green-deep/20 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck className="h-4 w-4 shrink-0 text-green" aria-hidden="true" />
          <div className="min-w-0 text-xs">
            <span className="font-semibold text-green">
              Firebase Database Connected
            </span>
            <p className="truncate text-cream/90">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cream/20 px-3 text-xs font-semibold text-muted hover:text-cream cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Firebase Email and Password connection"
      className={
        compact
          ? 'rounded-2xl border border-yellow/35 bg-purple-soft/25 p-5'
          : 'rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6'
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-cream">
            <Mail className="h-4 w-4 text-yellow" aria-hidden="true" />
            <span>Firebase Database Sync (Email &amp; Password)</span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {user
              ? 'Complete verification below to sync live Firestore orders, catalog edits, and permanent passcode storage.'
              : `Connect your Firebase Email & Password operator account (${BOOTSTRAP_ADMIN_EMAIL}) to manage live Firestore orders, catalog items, and cloud-persisted passcode changes.`}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      {info && (
        <div
          role="status"
          className="mt-3 rounded-xl border border-green/40 bg-green-deep/30 p-3 text-xs text-green"
        >
          {info}
        </div>
      )}

      {!user ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="fb-email" className="block text-xs text-muted">
                Operator Email *
              </label>
              <input
                id="fb-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={BOOTSTRAP_ADMIN_EMAIL}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-ink/80 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label htmlFor="fb-password" className="block text-xs text-muted">
                Firebase Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="fb-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-cream/15 bg-ink/80 pl-3 pr-10 text-sm text-cream"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-muted hover:text-cream cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setInfo(null);
                  setMode((m) => (m === 'signin' ? 'register' : 'signin'));
                }}
                className="font-medium text-yellow hover:underline cursor-pointer"
              >
                {mode === 'signin'
                  ? 'First time? Create Firebase Account'
                  : 'Already have an account? Sign In'}
              </button>

              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => void handlePasswordReset()}
                  disabled={busy}
                  className="text-muted hover:text-cream hover:underline cursor-pointer"
                >
                  Reset Password
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-yellow px-4 text-xs font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {busy
                  ? 'Connecting...'
                  : mode === 'signin'
                    ? 'Connect Firebase'
                    : 'Create & Verify'}
              </span>
            </button>
          </div>
        </form>
      ) : !user.emailVerified ? (
        <div className="mt-4 space-y-3 rounded-xl border border-yellow/35 bg-ink/70 p-4">
          <div className="flex items-start gap-2.5 text-xs">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-yellow"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-cream">
                Verify {user.email} to unlock Firestore access
              </p>
              <p className="mt-1 text-muted">
                Firebase security rules require verified operator emails before
                reading customer leads or saving catalog updates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSendVerification()}
              disabled={busy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-yellow px-3.5 text-xs font-semibold text-ink cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Verification Email</span>
            </button>
            <button
              type="button"
              onClick={() => void handleRefreshVerification()}
              disabled={busy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/20 px-3.5 text-xs font-semibold text-cream hover:border-yellow/50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>I&apos;ve Verified — Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/15 px-3 text-xs text-muted hover:text-cream cursor-pointer"
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 rounded-xl border border-yellow/35 bg-ink/70 p-4 text-xs">
          <p className="font-semibold text-cream">
            Signed in as {user.email} — UID not on admin allowlist yet.
          </p>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-cream/10 bg-purple-soft/30 px-3 py-2">
            <code className="truncate text-yellow">{user.uid}</code>
            <button
              type="button"
              onClick={() => void handleCopyUid()}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-cream hover:text-yellow cursor-pointer"
            >
              {copiedUid ? (
                <>
                  <Check className="h-3.5 w-3.5 text-green" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy UID</span>
                </>
              )}
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cream/20 px-3 text-xs text-cream cursor-pointer"
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

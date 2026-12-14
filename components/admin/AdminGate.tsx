'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {useFirebase} from '@/components/providers/FirebaseProvider';
import {BOOTSTRAP_ADMIN_EMAIL} from '@/lib/firebase/client';
import {SITE_CONFIG} from '@/lib/site-config';
import {AdminDashboard} from './AdminDashboard';
import type {PasscodeStatusMeta} from './AdminSecurityPanel';

export function AdminGate() {
  const {user, authReady, isAdmin, adminChecked, signInWithGoogle, signOut} =
    useFirebase();

  // Passcode session token held strictly in React memory (never persisted in localStorage/sessionStorage).
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [passcodeMeta, setPasscodeMeta] = useState<PasscodeStatusMeta | null>(
    null
  );

  const [passcodeInput, setPasscodeInput] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const checkingPasscodeStatus = Boolean(
    user && isAdmin && adminChecked && !passcodeMeta && !authError
  );

  useEffect(() => {
    if (!user || !isAdmin || !adminChecked) return;
    let active = true;

    user
      .getIdToken()
      .then((idToken) =>
        fetch('/api/admin/passcode', {
          method: 'GET',
          headers: {Authorization: `Bearer ${idToken}`},
          cache: 'no-store',
        })
      )
      .then(async (res) => {
        const data = (await res.json()) as PasscodeStatusMeta & {error?: string};
        if (!active) return;
        if (!res.ok) {
          setAuthError(data.error || 'Unable to verify admin passcode status.');
          return;
        }
        setPasscodeMeta({
          configured: Boolean(data.configured),
          source: data.source || 'env',
          updatedAt: data.updatedAt ?? null,
          updatedByEmail: data.updatedByEmail ?? null,
        });
      })
      .catch(() => {
        if (active) {
          setAuthError('Unable to reach server authentication endpoint.');
        }
      });

    return () => {
      active = false;
    };
  }, [user, isAdmin, adminChecked]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Sign-In was cancelled.';
      setAuthError(
        msg.includes('popup-closed-by-user')
          ? 'Sign-in window closed before completing authentication.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPasscode = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setAuthError(null);

    const needsSetup = passcodeMeta?.source === 'needs_setup';
    if (needsSetup) {
      if (passcodeInput.length < 8) {
        setAuthError('Initial passcode must be at least 8 characters long.');
        return;
      }
      if (passcodeInput !== setupConfirm) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/passcode', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          needsSetup
            ? {mode: 'setup', newPasscode: passcodeInput}
            : {passcode: passcodeInput}
        ),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        source?: 'firestore' | 'env';
        error?: string;
      };

      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Passcode verification failed.');
        return;
      }

      setPasscodeInput('');
      setSetupConfirm('');
      if (data.source) {
        setPasscodeMeta((prev) => ({
          configured: true,
          source: data.source!,
          updatedAt: prev?.updatedAt ?? null,
          updatedByEmail: prev?.updatedByEmail ?? null,
        }));
      }
      setSessionToken(data.token);
    } catch {
      setAuthError('Network error verifying passcode. Please try again.');
    } finally {
      setSubmitting(false);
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

  // Render Unlocked Console
  if (user && isAdmin && sessionToken) {
    return (
      <AdminDashboard
        user={user}
        actor={{uid: user.uid, email: user.email || BOOTSTRAP_ADMIN_EMAIL}}
        passcodeMeta={passcodeMeta}
        onPasscodeUpdated={(nextToken, meta) => {
          setSessionToken(nextToken);
          setPasscodeMeta(meta);
        }}
        onLockConsole={() => {
          setSessionToken(null);
          setPasscodeInput('');
        }}
        onSignOut={async () => {
          setSessionToken(null);
          await signOut();
        }}
      />
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-ink bg-grain glow-ambient px-4 py-12 sm:px-6">
      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg text-sm font-medium text-muted hover:text-yellow"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to {SITE_CONFIG.name}</span>
          </Link>
        </div>

        <section
          aria-labelledby="admin-gate-heading"
          className="glass-card rounded-2xl p-6 shadow-2xl sm:p-8"
        >
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo.png"
              alt="Ten10 Cocktails logo"
              width={44}
              height={44}
              className="h-11 w-11 object-contain"
            />
            <div>
              <p className="type-eyebrow text-sm text-yellow">
                Protected Operations Desk
              </p>
              <h1
                id="admin-gate-heading"
                className="font-display text-2xl font-extrabold text-cream"
              >
                {SITE_CONFIG.name} Admin
              </h1>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-sm text-red-200"
            >
              {authError}
            </div>
          )}

          {!authReady || (user && !adminChecked) ? (
            <div className="mt-8 py-6 text-center text-sm text-muted">
              Verifying operator session...
            </div>
          ) : !user ? (
            <div className="mt-6 space-y-5">
              <p className="text-sm leading-relaxed text-muted">
                Sign in with an authorized Google operator account, then enter
                your admin passcode to unlock orders, bookings, and menu controls.
              </p>

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-yellow px-5 py-3 text-sm font-bold text-ink transition-transform hover:bg-[#ffe066] active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span>
                  {submitting ? 'Opening Google Sign-In...' : 'Continue with Google'}
                </span>
              </button>

              <p className="text-center text-xs text-muted/80">
                Restricted to authorized Ten10 Cocktails personnel via /admin.
              </p>
            </div>
          ) : !isAdmin ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-yellow/35 bg-purple-soft/40 p-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert
                    className="mt-0.5 h-5 w-5 shrink-0 text-yellow"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold text-cream">
                      Account Not on Admin Allowlist
                    </p>
                    <p className="mt-1 truncate text-xs text-muted">
                      Signed in as {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-cream/10 bg-ink/80 px-3 py-2">
                  <code className="truncate text-xs text-yellow">{user.uid}</code>
                  <button
                    type="button"
                    onClick={() => void handleCopyUid()}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded px-2 text-xs font-semibold text-cream hover:text-yellow cursor-pointer"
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

                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Ask the primary admin ({BOOTSTRAP_ADMIN_EMAIL}) to add your UID
                  under Security &amp; Passcode, or switch to the primary Google
                  account below.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-yellow px-4 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer"
                >
                  Switch Google Account
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-cream/20 px-4 text-sm font-medium text-cream hover:border-yellow/50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleVerifyPasscode} className="mt-6 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-green/35 bg-green-deep/25 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-green">
                    Google Operator Verified
                  </p>
                  <p className="truncate text-xs text-cream/90">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="shrink-0 text-xs font-medium text-muted hover:text-yellow cursor-pointer"
                >
                  Switch
                </button>
              </div>

              {checkingPasscodeStatus ? (
                <p className="py-4 text-center text-sm text-muted">
                  Checking console passcode settings...
                </p>
              ) : passcodeMeta?.source === 'needs_setup' ? (
                <>
                  <div className="rounded-xl border border-yellow/30 bg-yellow/10 p-3 text-xs leading-relaxed text-cream">
                    No server passcode is configured yet. Create your initial admin
                    passcode (minimum 8 characters) to lock and protect this console.
                  </div>

                  <div>
                    <label
                      htmlFor="admin-passcode-input"
                      className="block text-xs font-medium text-muted"
                    >
                      New Admin Passcode *
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="admin-passcode-input"
                        type={showPasscode ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={64}
                        autoComplete="new-password"
                        value={passcodeInput}
                        onChange={(e) => setPasscodeInput(e.target.value)}
                        placeholder="Enter at least 8 characters"
                        className="min-h-[46px] w-full rounded-xl border border-cream/15 bg-ink/80 pl-4 pr-11 text-sm text-cream"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasscode((v) => !v)}
                        aria-label={
                          showPasscode ? 'Hide passcode' : 'Show passcode'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-muted hover:text-cream cursor-pointer"
                      >
                        {showPasscode ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-passcode-confirm"
                      className="block text-xs font-medium text-muted"
                    >
                      Confirm Passcode *
                    </label>
                    <input
                      id="admin-passcode-confirm"
                      type={showPasscode ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={64}
                      autoComplete="new-password"
                      value={setupConfirm}
                      onChange={(e) => setSetupConfirm(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-cream/15 bg-ink/80 px-4 text-sm text-cream"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-passcode-input"
                      className="block text-xs font-medium text-muted"
                    >
                      Admin Passcode *
                    </label>
                    <span className="text-[11px] text-muted">
                      {passcodeMeta?.source === 'firestore'
                        ? 'Custom passcode active'
                        : 'Server passcode active'}
                    </span>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-passcode-input"
                      type={showPasscode ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter admin passcode"
                      className="min-h-[46px] w-full rounded-xl border border-cream/15 bg-ink/80 pl-4 pr-11 text-sm text-cream"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((v) => !v)}
                      aria-label={
                        showPasscode ? 'Hide passcode' : 'Show passcode'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-muted hover:text-cream cursor-pointer"
                    >
                      {showPasscode ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || checkingPasscodeStatus}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-yellow px-5 py-3 text-sm font-bold text-ink transition-transform hover:bg-[#ffe066] active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : passcodeMeta?.source === 'needs_setup'
                      ? 'Save Passcode & Unlock Console'
                      : 'Unlock Admin Console'}
                </span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

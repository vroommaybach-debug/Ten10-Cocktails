'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {ArrowLeft, Eye, EyeOff, KeyRound} from 'lucide-react';
import {useFirebase} from '@/components/providers/FirebaseProvider';
import {SITE_CONFIG} from '@/lib/site-config';
import {AdminDashboard} from './AdminDashboard';
import type {PasscodeStatusMeta} from './AdminSecurityPanel';

export function AdminGate() {
  const {user, authReady, isAdmin, adminChecked, signOut} = useFirebase();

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

  const checkingPasscodeStatus = Boolean(!passcodeMeta && !authError);

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    const loadStatus = async () => {
      try {
        const headers: Record<string, string> = {};
        if (user && isAdmin && adminChecked) {
          const idToken = await user.getIdToken();
          headers.Authorization = `Bearer ${idToken}`;
        }
        const res = await fetch('/api/admin/passcode', {
          method: 'GET',
          headers,
          cache: 'no-store',
        });
        const data = (await res.json()) as PasscodeStatusMeta & {error?: string};
        if (!active) return;
        if (!res.ok) {
          setAuthError(data.error || 'Unable to verify admin passcode status.');
          return;
        }
        setPasscodeMeta({
          configured: Boolean(data.configured),
          source: data.source || 'env',
          firebaseConnected: Boolean(data.firebaseConnected),
          updatedAt: data.updatedAt ?? null,
          updatedByEmail: data.updatedByEmail ?? null,
        });
      } catch {
        if (active) {
          setAuthError('Unable to reach server authentication endpoint.');
        }
      }
    };

    void loadStatus();
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin, adminChecked]);

  // If user connects Firebase Email & Password AFTER changing passcode at runtime, sync hash to Firestore.
  useEffect(() => {
    if (
      !sessionToken ||
      !user ||
      !isAdmin ||
      passcodeMeta?.source !== 'runtime'
    ) {
      return;
    }

    let active = true;
    user
      .getIdToken()
      .then((idToken) =>
        fetch('/api/admin/passcode', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${idToken}`,
            'X-Admin-Session': sessionToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({mode: 'sync_runtime'}),
        })
      )
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          synced?: boolean;
          updatedAt?: string;
          updatedByEmail?: string;
        };
        if (data.synced) {
          setPasscodeMeta((prev) => ({
            configured: true,
            source: 'firestore',
            firebaseConnected: true,
            updatedAt: data.updatedAt ?? prev?.updatedAt ?? null,
            updatedByEmail: data.updatedByEmail ?? prev?.updatedByEmail ?? null,
          }));
        }
      })
      .catch(() => {
        // Non-blocking background sync
      });

    return () => {
      active = false;
    };
  }, [sessionToken, user, isAdmin, passcodeMeta?.source]);

  const handleVerifyPasscode = async (e: FormEvent) => {
    e.preventDefault();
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
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (user && isAdmin) {
        const idToken = await user.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const res = await fetch('/api/admin/passcode', {
        method: 'POST',
        headers,
        body: JSON.stringify(
          needsSetup
            ? {mode: 'setup', newPasscode: passcodeInput}
            : {passcode: passcodeInput}
        ),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        source?: 'firestore' | 'runtime' | 'env';
        firebaseConnected?: boolean;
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
          firebaseConnected: Boolean(data.firebaseConnected),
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

  if (sessionToken) {
    return (
      <AdminDashboard
        user={user}
        isAdmin={isAdmin}
        sessionToken={sessionToken}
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
          if (user) {
            await signOut();
          }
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

          {checkingPasscodeStatus ? (
            <div className="mt-8 py-6 text-center text-sm text-muted">
              Checking passcode security status...
            </div>
          ) : (
            <form onSubmit={handleVerifyPasscode} className="mt-6 space-y-4">
              {passcodeMeta?.source === 'needs_setup' ? (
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
                <>
                  <p className="text-sm leading-relaxed text-muted">
                    Enter your admin passcode to unlock orders, bookings, menu
                    management, and console security settings.
                  </p>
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
                          : passcodeMeta?.source === 'runtime'
                            ? 'Updated passcode active'
                            : 'Passcode verification active'}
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
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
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

              <p className="text-center text-xs text-muted/80">
                Restricted to authorized Ten10 Cocktails personnel via /admin.
              </p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

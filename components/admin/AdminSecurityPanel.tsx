'use client';

import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {User} from 'firebase/auth';
import {
  addAdminAllowlistUser,
  fetchAdminAllowlist,
  removeAdminAllowlistUser,
  type AdminActor,
  type AdminAllowlistEntry,
} from '@/lib/firebase/admin-ops';
import {BOOTSTRAP_ADMIN_EMAIL} from '@/lib/firebase/client';
import {FirebaseEmailConnectCard} from './FirebaseEmailConnectCard';

export interface PasscodeStatusMeta {
  configured: boolean;
  source: 'firestore' | 'runtime' | 'env' | 'needs_setup';
  firebaseConnected?: boolean;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

export function AdminSecurityPanel({
  user,
  isAdmin,
  actor,
  sessionToken,
  passcodeMeta,
  onPasscodeUpdated,
  onChanged,
}: {
  user: User | null;
  isAdmin: boolean;
  actor: AdminActor;
  sessionToken: string;
  passcodeMeta: PasscodeStatusMeta | null;
  onPasscodeUpdated: (nextToken: string, meta: PasscodeStatusMeta) => void;
  onChanged?: () => void;
}) {
  // Passcode update state
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [updatingPasscode, setUpdatingPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [passcodeSuccess, setPasscodeSuccess] = useState<string | null>(null);

  // Team allowlist state
  const [admins, setAdmins] = useState<AdminAllowlistEntry[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [teamError, setTeamError] = useState<string | null>(null);
  const [teamSuccess, setTeamSuccess] = useState<string | null>(null);
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const loadAdmins = useCallback(() => {
    if (!user || !isAdmin) return;
    setLoadingAdmins(true);
    setTeamError(null);
    setReloadTick((t) => t + 1);
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    fetchAdminAllowlist()
      .then((list) => {
        if (active) setAdmins(list);
      })
      .catch((err) => {
        if (active) {
          setTeamError(
            err instanceof Error ? err.message : 'Unable to load admin team.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingAdmins(false);
      });
    return () => {
      active = false;
    };
  }, [user, isAdmin, reloadTick]);

  const handlePasscodeChange = async (e: FormEvent) => {
    e.preventDefault();
    setPasscodeError(null);
    setPasscodeSuccess(null);

    if (newPasscode.length < 8) {
      setPasscodeError('New passcode must be at least 8 characters long.');
      return;
    }
    if (newPasscode !== confirmPasscode) {
      setPasscodeError('New passcode and confirmation do not match.');
      return;
    }

    setUpdatingPasscode(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Admin-Session': sessionToken,
      };
      if (user && isAdmin) {
        const idToken = await user.getIdToken(true);
        headers.Authorization = `Bearer ${idToken}`;
      }

      const res = await fetch('/api/admin/passcode', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          currentPasscode,
          newPasscode,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        source?: 'firestore' | 'runtime';
        persistedToFirestore?: boolean;
        error?: string;
        updatedAt?: string;
        updatedByEmail?: string;
      };

      if (!res.ok || !data.token) {
        setPasscodeError(data.error || 'Could not update passcode.');
        return;
      }

      setCurrentPasscode('');
      setNewPasscode('');
      setConfirmPasscode('');
      setPasscodeSuccess(
        data.persistedToFirestore
          ? 'Admin passcode updated and encrypted in Cloud Firestore. Your new passcode is active immediately.'
          : 'Admin passcode updated for this active session. Connect Firebase Email & Password on the right to persist it to Cloud Firestore across server restarts.'
      );
      onPasscodeUpdated(data.token, {
        configured: true,
        source: data.source || 'runtime',
        firebaseConnected: Boolean(data.persistedToFirestore),
        updatedAt: data.updatedAt || new Date().toISOString(),
        updatedByEmail: data.updatedByEmail || actor.email,
      });
      onChanged?.();
    } catch {
      setPasscodeError('Network error while updating passcode.');
    } finally {
      setUpdatingPasscode(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setTeamError(null);
    setTeamSuccess(null);

    if (!/^[a-zA-Z0-9_\-]+$/.test(newUid.trim())) {
      setTeamError('Firebase UID may only contain letters, numbers, - and _.');
      return;
    }
    if (!newEmail.includes('@')) {
      setTeamError('Enter a valid operator email address.');
      return;
    }

    setAddingAdmin(true);
    try {
      await addAdminAllowlistUser({
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newName.trim() || undefined,
        actor,
      });
      setNewUid('');
      setNewEmail('');
      setNewName('');
      setTeamSuccess('Added admin operator to allowlist.');
      loadAdmins();
      onChanged?.();
    } catch (err) {
      setTeamError(
        err instanceof Error ? err.message : 'Unable to add admin operator.'
      );
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (entry: AdminAllowlistEntry) => {
    if (
      entry.uid === actor.uid ||
      entry.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL
    ) {
      return;
    }
    setTeamError(null);
    try {
      await removeAdminAllowlistUser({
        uid: entry.uid,
        email: entry.email,
        actor,
      });
      setTeamSuccess(`Removed ${entry.email} from admin allowlist.`);
      loadAdmins();
    } catch (err) {
      setTeamError(
        err instanceof Error ? err.message : 'Failed to remove admin.'
      );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Passcode Management */}
      <section className="space-y-5 rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6 lg:col-span-6">
        <div className="flex items-start justify-between gap-3 border-b border-cream/10 pb-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-cream">
              <KeyRound className="h-5 w-5 text-yellow" aria-hidden="true" />
              <span>Admin Console Passcode</span>
            </h3>
            <p className="mt-1 text-xs text-muted">
              {passcodeMeta?.source === 'firestore'
                ? `Active: Cloud-saved custom passcode${passcodeMeta.updatedByEmail ? ` (updated by ${passcodeMeta.updatedByEmail})` : ''}.`
                : passcodeMeta?.source === 'runtime'
                  ? 'Active: Updated session passcode (connect Firebase to save to cloud).'
                  : 'Active: Default environment passcode configured on server.'}
            </p>
          </div>
          <span className="rounded-md border border-green/40 bg-green/15 px-2.5 py-1 text-xs font-semibold text-green">
            Scrypt Protected
          </span>
        </div>

        {passcodeError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-sm text-red-200"
          >
            {passcodeError}
          </div>
        )}

        {passcodeSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-green/40 bg-green-deep/30 p-3.5 text-sm text-green"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{passcodeSuccess}</span>
          </div>
        )}

        <form onSubmit={handlePasscodeChange} className="space-y-4">
          <div>
            <label
              htmlFor="sec-current-passcode"
              className="block text-xs font-medium text-muted"
            >
              Current Passcode *
            </label>
            <div className="relative mt-1.5">
              <input
                id="sec-current-passcode"
                type={showCurrent ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={currentPasscode}
                onChange={(e) => setCurrentPasscode(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 pl-3.5 pr-11 text-sm text-cream"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={
                  showCurrent ? 'Hide current passcode' : 'Show current passcode'
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-muted hover:text-cream cursor-pointer"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="sec-new-passcode"
              className="block text-xs font-medium text-muted"
            >
              New Passcode (min 8 characters) *
            </label>
            <div className="relative mt-1.5">
              <input
                id="sec-new-passcode"
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={64}
                autoComplete="new-password"
                value={newPasscode}
                onChange={(e) => setNewPasscode(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 pl-3.5 pr-11 text-sm text-cream"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Hide new passcode' : 'Show new passcode'}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-muted hover:text-cream cursor-pointer"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="sec-confirm-passcode"
              className="block text-xs font-medium text-muted"
            >
              Confirm New Passcode *
            </label>
            <input
              id="sec-confirm-passcode"
              type={showNew ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={64}
              autoComplete="new-password"
              value={confirmPasscode}
              onChange={(e) => setConfirmPasscode(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3.5 text-sm text-cream"
            />
          </div>

          <button
            type="submit"
            disabled={updatingPasscode}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-yellow px-5 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
          >
            {updatingPasscode ? 'Updating Passcode...' : 'Change Admin Passcode'}
          </button>
        </form>
      </section>

      {/* Firebase Email & Password Sync + Allowlist */}
      <div className="space-y-6 lg:col-span-6">
        <FirebaseEmailConnectCard onConnected={onChanged} />

        {user && isAdmin && (
          <section className="space-y-5 rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6">
            <div className="border-b border-cream/10 pb-4">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-cream">
                <ShieldCheck className="h-5 w-5 text-green" aria-hidden="true" />
                <span>Authorized Firebase Operators</span>
              </h3>
              <p className="mt-1 text-xs text-muted">
                Primary operator ({BOOTSTRAP_ADMIN_EMAIL}) is always permitted.
                Add teammates by their Firebase UID below.
              </p>
            </div>

            {teamError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-sm text-red-200"
              >
                {teamError}
              </div>
            )}

            {teamSuccess && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-green/40 bg-green-deep/30 p-3.5 text-sm text-green"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{teamSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="adm-uid" className="block text-xs text-muted">
                  Firebase Auth UID *
                </label>
                <input
                  id="adm-uid"
                  required
                  value={newUid}
                  onChange={(e) => setNewUid(e.target.value)}
                  placeholder="e.g. X7kP..."
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div>
                <label htmlFor="adm-email" className="block text-xs text-muted">
                  Operator Email *
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="teammate@ten10cocktails.co.ng"
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="adm-name" className="block text-xs text-muted">
                    Display Name (optional)
                  </label>
                  <input
                    id="adm-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Operations Lead"
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingAdmin}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-yellow/60 bg-yellow/15 px-4 text-xs font-semibold text-yellow hover:bg-yellow/25 cursor-pointer disabled:opacity-50"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{addingAdmin ? 'Adding...' : 'Grant Access'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 border-t border-cream/10 pt-4">
              <p className="text-xs font-semibold text-muted">
                Current Allowlisted Operators
              </p>
              {loadingAdmins ? (
                <p className="text-xs text-muted">Loading team allowlist...</p>
              ) : admins.length === 0 ? (
                <p className="text-xs text-muted">
                  Only the primary admin account currently has access.
                </p>
              ) : (
                <ul className="space-y-2">
                  {admins.map((entry) => {
                    const isProtected =
                      entry.uid === actor.uid ||
                      entry.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
                    return (
                      <li
                        key={entry.uid}
                        className="flex items-center justify-between gap-3 rounded-xl border border-cream/10 bg-purple-soft/20 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-cream">
                            {entry.displayName || entry.email}
                          </p>
                          <p className="truncate font-mono text-[11px] text-muted">
                            {entry.email} · {entry.uid}
                          </p>
                        </div>
                        {!isProtected && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveAdmin(entry)}
                            aria-label={`Revoke admin access for ${entry.email}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type {User} from 'firebase/auth';
import {
  Activity,
  Calendar,
  Check,
  Database,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  ShoppingBag,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {GALLERY_EVENTS} from '@/lib/events';
import {MENU_ITEMS} from '@/lib/menu';
import {EVENT_PACKAGES} from '@/lib/packages';
import {
  fetchActivityLogs,
  fetchAdminCounts,
  type ActivityLogEntry,
  type AdminActor,
  type AdminCounts,
} from '@/lib/firebase/admin-ops';
import {seedCatalogIfNeeded} from '@/lib/firebase/seed';
import {SITE_CONFIG} from '@/lib/site-config';
import {cn} from '@/lib/utils';
import {AdminEventsFaqsPanel} from './AdminEventsFaqsPanel';
import {AdminHomeCopyPanel} from './AdminHomeCopyPanel';
import {AdminLeadsPanel} from './AdminLeadsPanel';
import {AdminMenuPanel} from './AdminMenuPanel';
import {AdminPackagesPanel} from './AdminPackagesPanel';
import {
  AdminSecurityPanel,
  type PasscodeStatusMeta,
} from './AdminSecurityPanel';
import {FirebaseEmailConnectCard} from './FirebaseEmailConnectCard';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'menu'
  | 'packages'
  | 'events'
  | 'copy'
  | 'security';

const TABS: Array<{id: AdminTab; label: string; icon: typeof LayoutDashboard}> = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'leads', label: 'Leads', icon: ShoppingBag},
  {id: 'menu', label: 'Menu', icon: Utensils},
  {id: 'packages', label: 'Packages', icon: Package},
  {id: 'events', label: 'Events & FAQs', icon: Calendar},
  {id: 'copy', label: 'Home Copy', icon: FileText},
  {id: 'security', label: 'Security & Passcode', icon: KeyRound},
];

export function AdminDashboard({
  user,
  isAdmin,
  sessionToken,
  passcodeMeta,
  onPasscodeUpdated,
  onLockConsole,
  onSignOut,
}: {
  user: User | null;
  isAdmin: boolean;
  sessionToken: string;
  passcodeMeta: PasscodeStatusMeta | null;
  onPasscodeUpdated: (nextToken: string, meta: PasscodeStatusMeta) => void;
  onLockConsole: () => void;
  onSignOut: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [counts, setCounts] = useState<AdminCounts | null>(null);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [overviewRefreshing, setOverviewRefreshing] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const actor: AdminActor = {
    uid: user?.uid || 'passcode-operator',
    email: user?.email || 'operator@ten10cocktails.co.ng',
  };

  const firebaseConnected = Boolean(user && isAdmin);
  const loadingOverview = Boolean(
    firebaseConnected && ((counts === null && !overviewError) || overviewRefreshing)
  );

  const loadOverview = useCallback(() => {
    if (!user || !isAdmin) return;
    setOverviewRefreshing(true);
    setOverviewError(null);
    setReloadTick((t) => t + 1);
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    Promise.all([fetchAdminCounts(), fetchActivityLogs()])
      .then(([nextCounts, nextLogs]) => {
        if (!active) return;
        setCounts(nextCounts);
        setLogs(nextLogs);
        setOverviewError(null);
      })
      .catch((err) => {
        if (!active) return;
        setOverviewError(
          err instanceof Error ? err.message : 'Unable to load overview metrics.'
        );
      })
      .finally(() => {
        if (active) setOverviewRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, [user, isAdmin, reloadTick]);

  const handleSeedCatalog = async (force = false) => {
    if (!firebaseConnected) return;
    setSeeding(true);
    setSeedMessage(null);
    setOverviewError(null);
    try {
      const res = await seedCatalogIfNeeded({
        actorUid: actor.uid,
        actorEmail: actor.email,
        force,
      });
      if (res.skipped) {
        setSeedMessage(
          'Catalog is already seeded in Firestore. Use Re-sync Defaults if you want to restore default items.'
        );
      } else {
        setSeedMessage(
          `Seeded ${res.counts.menu} menu items, ${res.counts.packages} packages, ${res.counts.events} events, and ${res.counts.faqs} FAQs into Firestore.`
        );
      }
      loadOverview();
    } catch (err) {
      setOverviewError(
        err instanceof Error ? err.message : 'Catalog seed failed.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const renderConnectRequiredCard = (sectionName: string) => (
    <div className="space-y-5">
      <div className="rounded-2xl border border-yellow/30 bg-purple-soft/20 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-cream">
          Connect Firebase Email &amp; Password to Manage {sectionName}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          You unlocked the console via your admin passcode. Because Cloud Firestore
          security rules require a verified Firebase operator session, sign in with
          your Email &amp; Password credentials below to read or edit live{' '}
          {sectionName.toLowerCase()}.
        </p>
      </div>
      <FirebaseEmailConnectCard onConnected={loadOverview} />
    </div>
  );

  return (
    <div className="min-h-screen bg-ink text-cream">
      {/* Dedicated Workspace Top Bar */}
      <header className="sticky top-0 z-40 border-b border-cream/10 bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo.png"
              alt="Ten10 Cocktails logo"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div>
              <p className="font-display text-base font-extrabold text-cream">
                {SITE_CONFIG.name} · Admin
              </p>
              <p className="text-xs text-muted">
                {firebaseConnected
                  ? actor.email
                  : 'Passcode Unlocked · Local Mode'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/15 px-3 text-xs font-semibold text-cream hover:border-yellow/50"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={onLockConsole}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-yellow/40 bg-yellow/10 px-3 text-xs font-semibold text-yellow hover:bg-yellow/20 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/15 px-3 text-xs font-semibold text-muted hover:text-cream cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Bar */}
        <div className="mx-auto w-full max-w-6xl overflow-x-auto px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="flex min-w-max gap-1 pb-2"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                    selected
                      ? 'bg-yellow text-ink'
                      : 'text-muted hover:bg-purple-soft/40 hover:text-cream'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {!firebaseConnected && activeTab !== 'security' && (
          <FirebaseEmailConnectCard compact onConnected={loadOverview} />
        )}

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-col gap-4 rounded-2xl border border-cream/12 bg-purple-soft/20 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-cream">
                  Operations Overview
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Manage incoming Lagos orders, event bookings, menu items, and
                  console security from /admin.
                </p>
              </div>

              {firebaseConnected && (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleSeedCatalog(false)}
                    disabled={seeding}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-yellow px-4 text-xs font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
                  >
                    <Database className="h-4 w-4" aria-hidden="true" />
                    <span>{seeding ? 'Seeding...' : 'Seed Initial Catalog'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSeedCatalog(true)}
                    disabled={seeding}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cream/20 px-4 text-xs font-semibold text-cream hover:border-yellow/50 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4 text-yellow" aria-hidden="true" />
                    <span>Re-sync Defaults</span>
                  </button>
                </div>
              )}
            </div>

            {overviewError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200"
              >
                {overviewError}
              </div>
            )}

            {seedMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-green/40 bg-green-deep/30 p-4 text-sm text-green"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{seedMessage}</span>
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {[
                {
                  label: 'Orders',
                  value: firebaseConnected ? counts?.orders : 'Sync',
                  tab: 'leads' as const,
                },
                {
                  label: 'Quotes',
                  value: firebaseConnected ? counts?.quotes : 'Sync',
                  tab: 'leads' as const,
                },
                {
                  label: 'Bookings',
                  value: firebaseConnected ? counts?.bookings : 'Sync',
                  tab: 'leads' as const,
                },
                {
                  label: 'Menu Items',
                  value: firebaseConnected
                    ? counts?.menu
                    : MENU_ITEMS.length,
                  tab: 'menu' as const,
                },
                {
                  label: 'Packages',
                  value: firebaseConnected
                    ? counts?.packages
                    : EVENT_PACKAGES.length,
                  tab: 'packages' as const,
                },
                {
                  label: 'Events',
                  value: firebaseConnected
                    ? counts?.events
                    : GALLERY_EVENTS.length,
                  tab: 'events' as const,
                },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setActiveTab(stat.tab)}
                  className="rounded-2xl border border-cream/12 bg-ink/80 p-4 text-left transition-colors hover:border-yellow/50 cursor-pointer"
                >
                  <span className="text-xs font-medium text-muted">
                    {stat.label}
                  </span>
                  <p className="mt-2 font-display text-3xl font-extrabold text-yellow">
                    {loadingOverview ? '—' : stat.value ?? 0}
                  </p>
                </button>
              ))}
            </div>

            {/* Activity Audit Feed */}
            <section className="rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-cream/10 pb-3">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cream">
                  <Activity className="h-4 w-4 text-green" aria-hidden="true" />
                  <span>Recent Admin Activity</span>
                </h2>
              </div>

              {!firebaseConnected ? (
                <p className="mt-4 text-sm text-muted">
                  Connect Firebase Email &amp; Password above to stream live
                  Firestore leads, catalog edits, and audit logs. You can update the
                  admin passcode immediately under Security &amp; Passcode.
                </p>
              ) : loadingOverview ? (
                <p className="mt-4 text-sm text-muted">Loading audit feed...</p>
              ) : logs.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  No admin actions recorded yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-cream/10">
                  {logs.slice(0, 12).map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-medium text-cream">
                          {log.summary}
                        </p>
                        <p className="text-xs text-muted">
                          {log.actorEmail} · {log.action}
                        </p>
                      </div>
                      <span className="text-xs text-muted">
                        {log.createdAtMs
                          ? new Date(log.createdAtMs).toLocaleString('en-NG', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })
                          : 'Just now'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}

        {activeTab === 'leads' &&
          (firebaseConnected ? (
            <AdminLeadsPanel actor={actor} onChanged={loadOverview} />
          ) : (
            renderConnectRequiredCard('Orders, Quotes & Bookings')
          ))}

        {activeTab === 'menu' &&
          (firebaseConnected ? (
            <AdminMenuPanel actor={actor} onChanged={loadOverview} />
          ) : (
            renderConnectRequiredCard('Menu Items')
          ))}

        {activeTab === 'packages' &&
          (firebaseConnected ? (
            <AdminPackagesPanel actor={actor} onChanged={loadOverview} />
          ) : (
            renderConnectRequiredCard('Event Packages')
          ))}

        {activeTab === 'events' &&
          (firebaseConnected ? (
            <AdminEventsFaqsPanel actor={actor} onChanged={loadOverview} />
          ) : (
            renderConnectRequiredCard('Events & FAQs')
          ))}

        {activeTab === 'copy' &&
          (firebaseConnected ? (
            <AdminHomeCopyPanel actor={actor} onChanged={loadOverview} />
          ) : (
            renderConnectRequiredCard('Home Copy')
          ))}

        {activeTab === 'security' && (
          <AdminSecurityPanel
            user={user}
            isAdmin={isAdmin}
            actor={actor}
            sessionToken={sessionToken}
            passcodeMeta={passcodeMeta}
            onPasscodeUpdated={onPasscodeUpdated}
            onChanged={loadOverview}
          />
        )}
      </div>
    </div>
  );
}

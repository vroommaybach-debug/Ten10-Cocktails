'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Calendar,
  Check,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminLead,
  fetchAdminLeads,
  updateAdminLead,
  type AdminActor,
  type AdminEventLeadRecord,
  type AdminLeadKind,
  type AdminOrderRecord,
} from '@/lib/firebase/admin-ops';
import type {LeadStatus} from '@/lib/firebase/firestore';
import {formatNGN} from '@/lib/format';
import {cn} from '@/lib/utils';

const STATUS_OPTIONS: LeadStatus[] = [
  'new',
  'contacted',
  'confirmed',
  'completed',
  'archived',
];

function formatDateMs(ms: number): string {
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function buildCustomerWhatsAppHref(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const normalized = digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

const STATUS_BADGE_STYLES: Record<LeadStatus, string> = {
  new: 'border-yellow/50 bg-yellow/15 text-yellow',
  contacted: 'border-purple/60 bg-purple/25 text-cream',
  confirmed: 'border-green/50 bg-green/20 text-green',
  completed: 'border-cream/25 bg-cream/10 text-cream/80',
  archived: 'border-cream/15 bg-ink/80 text-muted',
};

export function AdminLeadsPanel({
  actor,
  onChanged,
}: {
  actor: AdminActor;
  onChanged?: () => void;
}) {
  const [kind, setKind] = useState<AdminLeadKind>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [quotes, setQuotes] = useState<AdminEventLeadRecord[]>([]);
  const [bookings, setBookings] = useState<AdminEventLeadRecord[]>([]);

  const [draftStatus, setDraftStatus] = useState<Record<string, LeadStatus>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminLeads(kind)
      .then((result) => {
        if (!active) return;
        setOrders(result.orders);
        setQuotes(result.quotes);
        setBookings(result.bookings);

        const nextStatus: Record<string, LeadStatus> = {};
        const nextNotes: Record<string, string> = {};
        const allItems = [
          ...result.orders,
          ...result.quotes,
          ...result.bookings,
        ];
        for (const item of allItems) {
          nextStatus[item.id] = item.status;
          nextNotes[item.id] = item.notes || '';
        }
        setDraftStatus(nextStatus);
        setDraftNotes(nextNotes);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load leads from Firestore.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kind, reloadTick]);

  const handleSave = async (id: string, refId: string) => {
    setSavingId(id);
    setError(null);
    try {
      await updateAdminLead({
        kind,
        id,
        refId,
        status: draftStatus[id] || 'new',
        notes: draftNotes[id] || '',
        actor,
      });
      setSavedId(id);
      setTimeout(() => setSavedId(null), 2000);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lead.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string, refId: string) => {
    setSavingId(id);
    setError(null);
    try {
      await deleteAdminLead({kind, id, refId, actor});
      setConfirmDeleteId(null);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete lead.');
    } finally {
      setSavingId(null);
    }
  };

  const activeList =
    kind === 'orders' ? orders : kind === 'quotes' ? quotes : bookings;
  const filteredList =
    statusFilter === 'all'
      ? activeList
      : activeList.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Sub-tabs & Filter Controls */}
      <div className="flex flex-col gap-4 rounded-xl border border-cream/10 bg-purple-soft/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lead type">
          {(
            [
              {id: 'orders', label: 'Orders', icon: ShoppingBag},
              {id: 'quotes', label: 'Quotes', icon: Package},
              {id: 'bookings', label: 'Bookings', icon: Calendar},
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = kind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setKind(tab.id);
                  setConfirmDeleteId(null);
                }}
                className={cn(
                  'inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer',
                  active
                    ? 'border-yellow bg-yellow text-ink'
                    : 'border-cream/15 bg-ink/60 text-cream hover:border-yellow/50'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="lead-status-filter" className="text-xs font-medium text-muted">
            Status:
          </label>
          <select
            id="lead-status-filter"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | LeadStatus)
            }
            className="min-h-[42px] rounded-lg border border-cream/15 bg-ink px-3 py-2 text-sm text-cream"
          >
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cream/15 bg-ink/70 px-3.5 py-2 text-xs font-semibold text-cream hover:border-yellow/50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={cn('h-3.5 w-3.5', loading && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
          Loading {kind}...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center">
          <p className="font-display text-lg font-bold text-cream">
            No {kind} matching this filter
          </p>
          <p className="mt-1 text-sm text-muted">
            Submissions from the storefront automatically appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map((entry) => {
            const isOrder = kind === 'orders';
            const order = isOrder ? (entry as AdminOrderRecord) : null;
            const eventLead = !isOrder ? (entry as AdminEventLeadRecord) : null;
            const currentStatus = draftStatus[entry.id] || entry.status;
            const phone = order ? order.customerPhone : eventLead!.phone;
            const displayName = order
              ? order.customerName
              : eventLead!.fullName;
            const replyText = `Hello ${displayName}, this is Ten10 Cocktails regarding your reference ${entry.refId}.`;

            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold tracking-wider text-yellow">
                        {entry.refId}
                      </span>
                      <span
                        className={cn(
                          'rounded-md border px-2 py-0.5 text-xs font-semibold capitalize',
                          STATUS_BADGE_STYLES[entry.status]
                        )}
                      >
                        {entry.status}
                      </span>
                      <span className="text-xs text-muted">
                        {formatDateMs(entry.createdAtMs)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-cream">
                      {displayName} · <span className="text-muted">{phone}</span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildCustomerWhatsAppHref(phone, replyText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-green px-3.5 py-2 text-xs font-semibold text-ink hover:bg-green/90"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reply on WhatsApp</span>
                    </a>

                    {confirmDeleteId === entry.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDelete(entry.id, entry.refId)}
                          disabled={savingId === entry.id}
                          className="min-h-[40px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] rounded-lg border border-cream/20 px-3 py-1.5 text-xs text-cream cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete lead ${entry.refId}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-cream/15 text-muted hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Details */}
                {order ? (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 text-sm">
                      <p className="text-muted">
                        <strong className="text-cream">Delivery Area:</strong>{' '}
                        {order.deliveryArea}
                      </p>
                      <p className="text-muted">
                        <strong className="text-cream">Address:</strong>{' '}
                        {order.deliveryAddress}
                      </p>
                      <p className="text-muted">
                        <strong className="text-cream">Preferred Schedule:</strong>{' '}
                        {order.preferredDate}
                        {order.preferredTime ? ` at ${order.preferredTime}` : ''}
                      </p>
                      {order.customerEmail && (
                        <p className="text-muted">
                          <strong className="text-cream">Email:</strong>{' '}
                          {order.customerEmail}
                        </p>
                      )}
                    </div>
                    <div className="rounded-xl border border-cream/10 bg-purple-soft/20 p-3.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-muted">
                        <span>{order.totalUnits} total units</span>
                        <span className="text-yellow">
                          Est. {formatNGN(order.estimatedSubtotalNgn)}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-cream/90">
                        {order.items.map((item, idx) => (
                          <li
                            key={`${item.id}-${idx}`}
                            className="flex justify-between gap-2"
                          >
                            <span>
                              {item.quantity}× {item.name} ({item.unitLabel})
                            </span>
                            <span className="shrink-0 text-muted">
                              {formatNGN(item.priceNgn * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : eventLead ? (
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <span className="block text-xs text-muted">Package</span>
                      <span className="font-semibold text-yellow">
                        {eventLead.packageLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted">
                        Event & Guests
                      </span>
                      <span className="font-semibold text-cream">
                        {eventLead.eventType} · {eventLead.guestCount} guests
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted">
                        Date & Time
                      </span>
                      <span className="font-semibold text-cream">
                        {eventLead.eventDate}
                        {eventLead.startTime ? ` (${eventLead.startTime})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted">Venue</span>
                      <span className="inline-flex items-start gap-1 text-cream">
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green"
                          aria-hidden="true"
                        />
                        <span>{eventLead.venueLocation}</span>
                      </span>
                    </div>
                  </div>
                ) : null}

                {/* Status & Admin Notes Update Row */}
                <div className="mt-5 grid gap-3 border-t border-cream/10 pt-4 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`status-${entry.id}`}
                      className="block text-xs font-medium text-muted"
                    >
                      Pipeline Status
                    </label>
                    <select
                      id={`status-${entry.id}`}
                      value={currentStatus}
                      onChange={(e) =>
                        setDraftStatus((prev) => ({
                          ...prev,
                          [entry.id]: e.target.value as LeadStatus,
                        }))
                      }
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor={`notes-${entry.id}`}
                      className="block text-xs font-medium text-muted"
                    >
                      Internal Desk Notes
                    </label>
                    <input
                      id={`notes-${entry.id}`}
                      type="text"
                      value={draftNotes[entry.id] ?? ''}
                      onChange={(e) =>
                        setDraftNotes((prev) => ({
                          ...prev,
                          [entry.id]: e.target.value,
                        }))
                      }
                      placeholder="Deposit paid, bartender assigned, delivery time..."
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream placeholder:text-muted/60"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={() => void handleSave(entry.id, entry.refId)}
                      disabled={savingId === entry.id}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-yellow px-4 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
                    >
                      {savedId === entry.id ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <span>
                          {savingId === entry.id ? 'Saving...' : 'Update Lead'}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

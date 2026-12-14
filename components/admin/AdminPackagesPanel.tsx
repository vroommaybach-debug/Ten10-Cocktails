'use client';

import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {Check, Edit3, X} from 'lucide-react';
import {
  fetchAdminPackages,
  updateAdminPackage,
  type AdminActor,
  type AdminPackageRecord,
} from '@/lib/firebase/admin-ops';
import {formatNGN} from '@/lib/format';

export function AdminPackagesPanel({
  actor,
  onChanged,
}: {
  actor: AdminActor;
  onChanged?: () => void;
}) {
  const [packages, setPackages] = useState<AdminPackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{
    pkg: AdminPackageRecord;
    inclusionsText: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminPackages()
      .then((list) => {
        if (active) setPackages(list);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load event packages.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const inclusions = editing.inclusionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await updateAdminPackage({
        pkg: {...editing.pkg, inclusions},
        actor,
      });

      setSuccessMsg(`Updated ${editing.pkg.name} package.`);
      setEditing(null);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update package.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-green/40 bg-green-deep/30 p-3.5 text-sm text-green"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-yellow/40 bg-ink/95 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-cream/10 pb-3">
            <h3 className="font-display text-lg font-bold text-yellow">
              Edit {editing.pkg.name} Package
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close package editor"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-cream cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="pkg-guests"
                className="block text-xs font-medium text-muted"
              >
                Guest Range
              </label>
              <input
                id="pkg-guests"
                required
                value={editing.pkg.guestRange}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          pkg: {...prev.pkg, guestRange: e.target.value},
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="pkg-window"
                className="block text-xs font-medium text-muted"
              >
                Service Window
              </label>
              <input
                id="pkg-window"
                required
                value={editing.pkg.serviceWindow}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          pkg: {...prev.pkg, serviceWindow: e.target.value},
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="pkg-basis"
                className="block text-xs font-medium text-muted"
              >
                Price Basis Label
              </label>
              <input
                id="pkg-basis"
                required
                value={editing.pkg.priceBasis}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          pkg: {...prev.pkg, priceBasis: e.target.value},
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="pkg-price"
                className="block text-xs font-medium text-muted"
              >
                Starting Price (NGN, blank = Quote)
              </label>
              <input
                id="pkg-price"
                type="number"
                min={0}
                value={editing.pkg.startingPriceNgn ?? ''}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          pkg: {
                            ...prev.pkg,
                            startingPriceNgn: e.target.value
                              ? Number(e.target.value)
                              : null,
                          },
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pkg-tagline"
                className="block text-xs font-medium text-muted"
              >
                Tagline
              </label>
              <input
                id="pkg-tagline"
                required
                value={editing.pkg.tagline}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {...prev, pkg: {...prev.pkg, tagline: e.target.value}}
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="pkg-bestfor"
                className="block text-xs font-medium text-muted"
              >
                Best For
              </label>
              <input
                id="pkg-bestfor"
                required
                value={editing.pkg.bestFor}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {...prev, pkg: {...prev.pkg, bestFor: e.target.value}}
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pkg-inclusions"
              className="block text-xs font-medium text-muted"
            >
              Inclusions (one per line)
            </label>
            <textarea
              id="pkg-inclusions"
              rows={4}
              value={editing.inclusionsText}
              onChange={(e) =>
                setEditing((prev) =>
                  prev ? {...prev, inclusionsText: e.target.value} : null
                )
              }
              className="mt-1.5 w-full rounded-lg border border-cream/15 bg-purple-soft/30 p-3 text-sm text-cream"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-4">
            <div className="flex gap-5">
              <label className="inline-flex items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={editing.pkg.published}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            pkg: {...prev.pkg, published: e.target.checked},
                          }
                        : null
                    )
                  }
                />
                <span>Published</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={editing.pkg.featured}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            pkg: {...prev.pkg, featured: e.target.checked},
                          }
                        : null
                    )
                  }
                />
                <span>Featured Tier</span>
              </label>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[42px] rounded-lg border border-cream/20 px-4 text-sm text-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] rounded-lg bg-yellow px-5 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Package'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
          Loading event packages...
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
          No packages seeded in Firestore yet. Use Overview &rarr; Seed Catalog first.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col justify-between rounded-2xl border border-cream/12 bg-ink/80 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-green">
                      {pkg.guestRange} · {pkg.serviceWindow}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-cream">
                      {pkg.name}
                    </h3>
                  </div>
                  <span className="font-display text-base font-bold text-yellow">
                    {pkg.startingPriceNgn != null
                      ? formatNGN(pkg.startingPriceNgn)
                      : pkg.priceBasis}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">{pkg.tagline}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-cream/10 pt-3">
                <span className="text-xs text-muted">
                  {pkg.inclusions.length} inclusions ·{' '}
                  {pkg.published ? 'Published' : 'Hidden'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setEditing({
                      pkg: {...pkg},
                      inclusionsText: pkg.inclusions.join('\n'),
                    });
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/20 px-3 text-xs font-semibold text-cream hover:border-yellow/60 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Tier</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

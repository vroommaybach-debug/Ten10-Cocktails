'use client';

import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteAdminMenuItem,
  fetchAdminMenu,
  saveAdminMenuItem,
  slugifyId,
  type AdminActor,
  type AdminMenuRecord,
} from '@/lib/firebase/admin-ops';
import {uploadAdminImage} from '@/lib/firebase/storage';
import {formatNGN} from '@/lib/format';
import type {MenuCategory, MenuItem} from '@/lib/types';
import {cn} from '@/lib/utils';

const CATEGORIES: MenuCategory[] = ['Cocktails', 'Juices', 'Mixers', 'Liquids'];
const ACCENT_TONES: Array<MenuItem['accentTone']> = [
  'purple',
  'green',
  'yellow',
];

function createEmptyMenuItem(nextSortOrder: number): MenuItem {
  return {
    id: `drink-${Date.now()}`,
    slug: '',
    name: '',
    category: 'Cocktails',
    shortNote: '',
    description: '',
    tastingNotes: [],
    unitLabel: '5L Keg',
    servingsEstimate: '25–30 glasses',
    priceNgn: 45000,
    featured: false,
    available: true,
    sortOrder: nextSortOrder,
    accentTone: 'purple',
    image: '',
  };
}

export function AdminMenuPanel({
  actor,
  onChanged,
}: {
  actor: AdminActor;
  onChanged?: () => void;
}) {
  const [items, setItems] = useState<AdminMenuRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'All' | MenuCategory>(
    'All'
  );
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editing, setEditing] = useState<{
    isNew: boolean;
    item: MenuItem;
    tastingText: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminMenu()
      .then((list) => {
        if (active) setItems(list);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load menu catalog.'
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

  const openEditor = (item?: AdminMenuRecord) => {
    setError(null);
    setSuccessMsg(null);
    if (item) {
      setEditing({
        isNew: false,
        item: {...item},
        tastingText: item.tastingNotes.join(', '),
      });
    } else {
      setEditing({
        isNew: true,
        item: createEmptyMenuItem(items.length + 1),
        tastingText: 'Crisp Citrus, Botanical Finish',
      });
    }
  };

  const handleUploadPhoto = async (file: File) => {
    if (!editing) return;
    setUploadingImage(true);
    setError(null);
    try {
      const url = await uploadAdminImage({
        folder: 'menu',
        slug: editing.item.slug || editing.item.name || editing.item.id,
        file,
      });
      setEditing((prev) =>
        prev ? {...prev, item: {...prev.item, image: url}} : null
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Image upload to Firebase failed.'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const cleanName = editing.item.name.trim();
    if (cleanName.length < 2) {
      setError('Drink name must be at least 2 characters.');
      return;
    }
    if (editing.item.description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const tastingNotes = editing.tastingText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);

      const finalSlug = slugifyId(
        editing.item.slug || cleanName,
        editing.item.id
      );
      const finalId = editing.isNew ? finalSlug : editing.item.id;

      await saveAdminMenuItem({
        isNew: editing.isNew,
        item: {
          ...editing.item,
          id: finalId,
          slug: finalSlug,
          tastingNotes,
        },
        actor,
      });

      setEditing(null);
      setSuccessMsg(`Saved "${cleanName}".`);
      await load();
      onChanged?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save menu item.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AdminMenuRecord) => {
    setSaving(true);
    setError(null);
    try {
      await deleteAdminMenuItem({id: item.id, name: item.name, actor});
      setConfirmDeleteId(null);
      setSuccessMsg(`Deleted "${item.name}".`);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item.');
    } finally {
      setSaving(false);
    }
  };

  const visibleItems =
    categoryFilter === 'All'
      ? items
      : items.filter((i) => i.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-cream/10 bg-purple-soft/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer',
                categoryFilter === cat
                  ? 'border-yellow bg-yellow text-ink'
                  : 'border-cream/15 bg-ink/70 text-cream hover:border-yellow/50'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-yellow px-4 py-2 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Drink</span>
        </button>
      </div>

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

      {/* Editor Card */}
      {editing && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-yellow/40 bg-ink/95 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-cream/10 pb-3">
            <h3 className="font-display text-lg font-bold text-yellow">
              {editing.isNew
                ? 'New Menu Item'
                : `Edit "${editing.item.name}"`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close menu editor"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-cream cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="menu-name"
                className="block text-xs font-medium text-muted"
              >
                Name *
              </label>
              <input
                id="menu-name"
                required
                value={editing.item.name}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {...prev.item, name: e.target.value},
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="menu-category"
                className="block text-xs font-medium text-muted"
              >
                Category *
              </label>
              <select
                id="menu-category"
                value={editing.item.category}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {
                            ...prev.item,
                            category: e.target.value as MenuCategory,
                          },
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="menu-price"
                className="block text-xs font-medium text-muted"
              >
                Price (NGN) *
              </label>
              <input
                id="menu-price"
                type="number"
                min={0}
                required
                value={editing.item.priceNgn}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {
                            ...prev.item,
                            priceNgn: Number(e.target.value) || 0,
                          },
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="menu-unit"
                className="block text-xs font-medium text-muted"
              >
                Unit Label *
              </label>
              <input
                id="menu-unit"
                required
                value={editing.item.unitLabel}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {...prev.item, unitLabel: e.target.value},
                        }
                      : null
                  )
                }
                placeholder="e.g. 5L Keg or 1L Bottle"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="menu-servings"
                className="block text-xs font-medium text-muted"
              >
                Servings Estimate *
              </label>
              <input
                id="menu-servings"
                required
                value={editing.item.servingsEstimate}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {
                            ...prev.item,
                            servingsEstimate: e.target.value,
                          },
                        }
                      : null
                  )
                }
                placeholder="e.g. 25–30 glasses"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="menu-accent"
                className="block text-xs font-medium text-muted"
              >
                Card Accent Tone
              </label>
              <select
                id="menu-accent"
                value={editing.item.accentTone}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {
                            ...prev.item,
                            accentTone: e.target.value as MenuItem['accentTone'],
                          },
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              >
                {ACCENT_TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="menu-short-note"
                className="block text-xs font-medium text-muted"
              >
                Short Note *
              </label>
              <input
                id="menu-short-note"
                required
                value={editing.item.shortNote}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          item: {...prev.item, shortNote: e.target.value},
                        }
                      : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div>
              <label
                htmlFor="menu-tasting"
                className="block text-xs font-medium text-muted"
              >
                Tasting Notes (comma-separated)
              </label>
              <input
                id="menu-tasting"
                value={editing.tastingText}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? {...prev, tastingText: e.target.value} : null
                  )
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-desc"
              className="block text-xs font-medium text-muted"
            >
              Description *
            </label>
            <textarea
              id="menu-desc"
              rows={3}
              required
              value={editing.item.description}
              onChange={(e) =>
                setEditing((prev) =>
                  prev
                    ? {
                        ...prev,
                        item: {...prev.item, description: e.target.value},
                      }
                    : null
                )
              }
              className="mt-1.5 w-full rounded-lg border border-cream/15 bg-purple-soft/30 p-3 text-sm text-cream"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="menu-image-url"
                className="block text-xs font-medium text-muted"
              >
                Image URL or Upload WebP Photo
              </label>
              <input
                id="menu-image-url"
                value={editing.item.image || ''}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {...prev, item: {...prev.item, image: e.target.value}}
                      : null
                  )
                }
                placeholder="/images/... or https://..."
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            </div>

            <div className="flex items-end gap-3">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-cream/20 bg-purple-soft/40 px-4 text-xs font-semibold text-cream hover:border-yellow/50">
                <ImagePlus className="h-4 w-4 text-yellow" aria-hidden="true" />
                <span>
                  {uploadingImage ? 'Compressing & Uploading...' : 'Upload Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadPhoto(file);
                  }}
                  className="sr-only"
                />
              </label>

              <label className="inline-flex min-h-[42px] items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={editing.item.available}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {...prev.item, available: e.target.checked},
                          }
                        : null
                    )
                  }
                />
                <span>Available</span>
              </label>

              <label className="inline-flex min-h-[42px] items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={editing.item.featured}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {...prev.item, featured: e.target.checked},
                          }
                        : null
                    )
                  }
                />
                <span>Featured</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-cream/10 pt-4">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[42px] rounded-lg border border-cream/20 px-4 text-sm font-medium text-cream cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="min-h-[42px] rounded-lg bg-yellow px-5 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Drink'}
            </button>
          </div>
        </form>
      )}

      {/* Items Grid */}
      {loading ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
          Loading menu items...
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
          No menu items in Firestore yet. Click &ldquo;Seed Catalog&rdquo; in Overview
          or add a drink above.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-cream/12 bg-ink/80 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-green">
                      {item.category} · {item.unitLabel}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-cream">
                      {item.name}
                    </h3>
                  </div>
                  <span className="font-display text-base font-bold text-yellow">
                    {formatNGN(item.priceNgn)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">{item.shortNote}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span
                    className={cn(
                      'rounded px-2 py-0.5 font-medium',
                      item.available
                        ? 'bg-green/15 text-green'
                        : 'bg-cream/10 text-muted'
                    )}
                  >
                    {item.available ? 'Available' : 'Hidden'}
                  </span>
                  {item.featured && (
                    <span className="rounded bg-yellow/15 px-2 py-0.5 font-medium text-yellow">
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-cream/10 pt-3">
                <button
                  type="button"
                  onClick={() => openEditor(item)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream/20 px-3 text-xs font-semibold text-cream hover:border-yellow/60 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      disabled={saving}
                      className="min-h-[38px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[38px] rounded-lg border border-cream/20 px-2.5 text-xs text-cream cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-cream/15 text-muted hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

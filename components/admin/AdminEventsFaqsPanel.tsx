'use client';

import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {Check, Edit3, ImagePlus, Plus, Trash2, X} from 'lucide-react';
import {
  deleteAdminEvent,
  deleteAdminFaq,
  fetchAdminEvents,
  fetchAdminFaqs,
  saveAdminEvent,
  saveAdminFaq,
  slugifyId,
  type AdminActor,
  type AdminEventRecord,
  type AdminFaqRecord,
} from '@/lib/firebase/admin-ops';
import {uploadAdminImage} from '@/lib/firebase/storage';
import type {EventCategory, FaqItem} from '@/lib/types';

const EVENT_TYPES: EventCategory[] = [
  'Weddings',
  'Birthdays',
  'Corporate',
  'Launches',
  'Private Parties',
];
const FAQ_CATEGORIES: Array<FaqItem['category']> = [
  'Pricing',
  'Logistics',
  'Menu & Safety',
  'Bookings',
];

export function AdminEventsFaqsPanel({
  actor,
  onChanged,
}: {
  actor: AdminActor;
  onChanged?: () => void;
}) {
  const [events, setEvents] = useState<AdminEventRecord[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingEvent, setEditingEvent] = useState<{
    isNew: boolean;
    item: AdminEventRecord;
    poursText: string;
  } | null>(null);
  const [editingFaq, setEditingFaq] = useState<{
    isNew: boolean;
    item: AdminFaqRecord;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminEvents(), fetchAdminFaqs()])
      .then(([ev, fq]) => {
        if (!active) return;
        setEvents(ev);
        setFaqs(fq);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load events & FAQs.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleUploadEventPhoto = async (file: File) => {
    if (!editingEvent) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadAdminImage({
        folder: 'events',
        slug:
          editingEvent.item.slug ||
          editingEvent.item.title ||
          editingEvent.item.id,
        file,
      });
      setEditingEvent((prev) =>
        prev ? {...prev, item: {...prev.item, image: url}} : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setSaving(true);
    setError(null);
    try {
      const poursServed = editingEvent.poursText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);

      const finalSlug = slugifyId(
        editingEvent.item.slug || editingEvent.item.title,
        'event'
      );
      const finalId = editingEvent.isNew ? finalSlug : editingEvent.item.id;

      await saveAdminEvent({
        isNew: editingEvent.isNew,
        eventItem: {
          ...editingEvent.item,
          id: finalId,
          slug: finalSlug,
          poursServed,
        },
        actor,
      });

      setEditingEvent(null);
      setSuccessMsg('Saved event showcase entry.');
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    setSaving(true);
    setError(null);
    try {
      await saveAdminFaq({
        isNew: editingFaq.isNew,
        faq: editingFaq.item,
        actor,
      });
      setEditingFaq(null);
      setSuccessMsg('Saved FAQ entry.');
      await load();
      onChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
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

      {/* Gallery Events Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-cream">
              Gallery Events & Case Studies
            </h3>
            <p className="text-xs text-muted">
              Showcases displayed across the homepage and /events.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingEvent({
                isNew: true,
                item: {
                  id: `evt-${Date.now()}`,
                  slug: '',
                  title: '',
                  eventType: 'Weddings',
                  location: 'Victoria Island, Lagos',
                  guestCountLabel: '250 Guests',
                  summary: '',
                  poursServed: ['Zobo Rum Punch'],
                  outcomeMetric: 'Zero Bar Queues',
                  accentTone: 'purple',
                  image: '',
                  published: true,
                  sortOrder: events.length + 1,
                },
                poursText: 'Zobo Rum Punch, Pineapple Ginger Splash',
              })
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-yellow px-4 text-xs font-semibold text-ink hover:bg-[#ffe066] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Event</span>
          </button>
        </div>

        {editingEvent && (
          <form
            onSubmit={handleSaveEvent}
            className="space-y-4 rounded-2xl border border-yellow/40 bg-ink/95 p-5"
          >
            <div className="flex items-center justify-between border-b border-cream/10 pb-2">
              <span className="font-display text-base font-bold text-yellow">
                {editingEvent.isNew ? 'New Event Entry' : 'Edit Event Entry'}
              </span>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                aria-label="Close event editor"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-cream cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="ev-title" className="block text-xs text-muted">
                  Title *
                </label>
                <input
                  id="ev-title"
                  required
                  value={editingEvent.item.title}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {...prev.item, title: e.target.value},
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div>
                <label htmlFor="ev-type" className="block text-xs text-muted">
                  Category *
                </label>
                <select
                  id="ev-type"
                  value={editingEvent.item.eventType}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {
                              ...prev.item,
                              eventType: e.target.value as EventCategory,
                            },
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ev-loc" className="block text-xs text-muted">
                  Location *
                </label>
                <input
                  id="ev-loc"
                  required
                  value={editingEvent.item.location}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {...prev.item, location: e.target.value},
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div>
                <label htmlFor="ev-guests" className="block text-xs text-muted">
                  Guest Count Label *
                </label>
                <input
                  id="ev-guests"
                  required
                  value={editingEvent.item.guestCountLabel}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {
                              ...prev.item,
                              guestCountLabel: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div>
                <label htmlFor="ev-metric" className="block text-xs text-muted">
                  Outcome Metric *
                </label>
                <input
                  id="ev-metric"
                  required
                  value={editingEvent.item.outcomeMetric}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {
                              ...prev.item,
                              outcomeMetric: e.target.value,
                            },
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>

              <div>
                <label htmlFor="ev-pours" className="block text-xs text-muted">
                  Pours Served (comma-separated)
                </label>
                <input
                  id="ev-pours"
                  value={editingEvent.poursText}
                  onChange={(e) =>
                    setEditingEvent((prev) =>
                      prev ? {...prev, poursText: e.target.value} : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ev-summary" className="block text-xs text-muted">
                Summary *
              </label>
              <textarea
                id="ev-summary"
                rows={2}
                required
                value={editingEvent.item.summary}
                onChange={(e) =>
                  setEditingEvent((prev) =>
                    prev
                      ? {...prev, item: {...prev.item, summary: e.target.value}}
                      : null
                  )
                }
                className="mt-1 w-full rounded-lg border border-cream/15 bg-purple-soft/30 p-3 text-sm text-cream"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-cream/20 bg-purple-soft/40 px-3.5 text-xs font-semibold text-cream">
                  <ImagePlus className="h-4 w-4 text-yellow" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Event Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadEventPhoto(file);
                    }}
                    className="sr-only"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-cream">
                  <input
                    type="checkbox"
                    checked={editingEvent.item.published}
                    onChange={(e) =>
                      setEditingEvent((prev) =>
                        prev
                          ? {
                              ...prev,
                              item: {...prev.item, published: e.target.checked},
                            }
                          : null
                      )
                    }
                  />
                  <span>Published</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving || uploading}
                className="min-h-[40px] rounded-lg bg-yellow px-4 text-xs font-semibold text-ink cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Event'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="text-sm text-muted">Loading events...</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-cream/10 bg-ink/75 p-4"
              >
                <div>
                  <span className="text-xs font-semibold text-green">
                    {ev.eventType} · {ev.guestCountLabel}
                  </span>
                  <h4 className="font-display text-base font-bold text-cream">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-muted">{ev.location}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingEvent({
                        isNew: false,
                        item: {...ev},
                        poursText: ev.poursServed.join(', '),
                      })
                    }
                    aria-label={`Edit event ${ev.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/15 text-cream hover:border-yellow/60 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void deleteAdminEvent({id: ev.id, title: ev.title, actor}).then(() => {
                        void load();
                        onChanged?.();
                      })
                    }
                    aria-label={`Delete event ${ev.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAQs Section */}
      <section className="space-y-4 border-t border-cream/10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-cream">
              Frequently Asked Questions
            </h3>
            <p className="text-xs text-muted">Shown on /faq.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingFaq({
                isNew: true,
                item: {
                  id: `faq-${Date.now()}`,
                  category: 'Pricing',
                  question: '',
                  answer: '',
                  published: true,
                  sortOrder: faqs.length + 1,
                },
              })
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-yellow/60 bg-yellow/10 px-4 text-xs font-semibold text-yellow hover:bg-yellow/20 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </button>
        </div>

        {editingFaq && (
          <form
            onSubmit={handleSaveFaq}
            className="space-y-3 rounded-2xl border border-yellow/40 bg-ink/95 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="faq-cat" className="block text-xs text-muted">
                  Category
                </label>
                <select
                  id="faq-cat"
                  value={editingFaq.item.category}
                  onChange={(e) =>
                    setEditingFaq((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {
                              ...prev.item,
                              category: e.target.value as FaqItem['category'],
                            },
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                >
                  {FAQ_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="faq-q" className="block text-xs text-muted">
                  Question *
                </label>
                <input
                  id="faq-q"
                  required
                  value={editingFaq.item.question}
                  onChange={(e) =>
                    setEditingFaq((prev) =>
                      prev
                        ? {
                            ...prev,
                            item: {...prev.item, question: e.target.value},
                          }
                        : null
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
                />
              </div>
            </div>

            <div>
              <label htmlFor="faq-a" className="block text-xs text-muted">
                Answer *
              </label>
              <textarea
                id="faq-a"
                rows={3}
                required
                value={editingFaq.item.answer}
                onChange={(e) =>
                  setEditingFaq((prev) =>
                    prev
                      ? {...prev, item: {...prev.item, answer: e.target.value}}
                      : null
                  )
                }
                className="mt-1 w-full rounded-lg border border-cream/15 bg-purple-soft/30 p-3 text-sm text-cream"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="min-h-[38px] rounded-lg border border-cream/20 px-3 text-xs text-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[38px] rounded-lg bg-yellow px-4 text-xs font-semibold text-ink cursor-pointer"
              >
                Save FAQ
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-cream/10 bg-ink/75 p-4"
            >
              <div>
                <span className="text-xs font-semibold text-yellow">
                  {faq.category}
                </span>
                <p className="mt-0.5 text-sm font-semibold text-cream">
                  {faq.question}
                </p>
                <p className="mt-1 text-xs text-muted line-clamp-2">
                  {faq.answer}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingFaq({isNew: false, item: {...faq}})}
                  aria-label={`Edit FAQ ${faq.question}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/15 text-cream hover:border-yellow/60 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void deleteAdminFaq({
                      id: faq.id,
                      question: faq.question,
                      actor,
                    }).then(() => {
                      void load();
                      onChanged?.();
                    })
                  }
                  aria-label={`Delete FAQ ${faq.question}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/15 text-muted hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

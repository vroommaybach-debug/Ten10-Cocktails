'use client';

import {useEffect, useState, type FormEvent} from 'react';
import {Check} from 'lucide-react';
import {
  saveAdminHomeCopy,
  type AdminActor,
} from '@/lib/firebase/admin-ops';
import {fetchPublicHomeCopy} from '@/lib/firebase/firestore';
import {PAGE_COPY} from '@/lib/pages';
import type {PageCopy} from '@/lib/types';

const COPY_FIELDS: Array<{key: keyof PageCopy; label: string; multiline?: boolean}> = [
  {key: 'homeHeroEyebrow', label: 'Hero Eyebrow'},
  {key: 'homeHeroHeadline', label: 'Hero Headline'},
  {key: 'homeHeroSubheadline', label: 'Hero Subheadline', multiline: true},
  {key: 'homeScorecardEyebrow', label: 'Scorecard Eyebrow'},
  {key: 'homeScorecardHeadline', label: 'Scorecard Headline'},
  {key: 'homeSignatureEyebrow', label: 'Signature Menu Eyebrow'},
  {key: 'homeSignatureHeadline', label: 'Signature Menu Headline'},
  {key: 'homeTestimonialsEyebrow', label: 'Testimonials Eyebrow'},
  {key: 'homeTestimonialsHeadline', label: 'Testimonials Headline'},
  {key: 'homeClosingEyebrow', label: 'Closing CTA Eyebrow'},
  {key: 'homeClosingHeadline', label: 'Closing CTA Headline'},
  {key: 'homeClosingBody', label: 'Closing CTA Body', multiline: true},
];

export function AdminHomeCopyPanel({
  actor,
  onChanged,
}: {
  actor: AdminActor;
  onChanged?: () => void;
}) {
  const [copy, setCopy] = useState<PageCopy>(PAGE_COPY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicHomeCopy()
      .then((data) => {
        if (active) setCopy(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load copy.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await saveAdminHomeCopy({copy, published: true, actor});
      setSaved(true);
      onChanged?.();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save storefront copy.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-cream/10 bg-ink/50 p-10 text-center text-sm text-muted">
        Loading homepage copy...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-cream/12 bg-ink/80 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-cream">
            Homepage Editorial Copy
          </h3>
          <p className="text-xs text-muted">
            Updates live Firestore document pages/home.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-yellow px-5 text-sm font-semibold text-ink hover:bg-[#ffe066] cursor-pointer disabled:opacity-50"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Published</span>
            </>
          ) : (
            <span>{saving ? 'Saving...' : 'Save Home Copy'}</span>
          )}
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

      <div className="grid gap-4 md:grid-cols-2">
        {COPY_FIELDS.map((field) => (
          <div
            key={field.key}
            className={field.multiline ? 'md:col-span-2' : undefined}
          >
            <label
              htmlFor={`copy-${field.key}`}
              className="block text-xs font-medium text-muted"
            >
              {field.label}
            </label>
            {field.multiline ? (
              <textarea
                id={`copy-${field.key}`}
                rows={3}
                required
                value={copy[field.key]}
                onChange={(e) =>
                  setCopy((prev) => ({...prev, [field.key]: e.target.value}))
                }
                className="mt-1.5 w-full rounded-lg border border-cream/15 bg-purple-soft/30 p-3 text-sm text-cream"
              />
            ) : (
              <input
                id={`copy-${field.key}`}
                required
                value={copy[field.key]}
                onChange={(e) =>
                  setCopy((prev) => ({...prev, [field.key]: e.target.value}))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-cream/15 bg-purple-soft/30 px-3 text-sm text-cream"
              />
            )}
          </div>
        ))}
      </div>
    </form>
  );
}

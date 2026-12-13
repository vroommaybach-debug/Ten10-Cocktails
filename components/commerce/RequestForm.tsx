'use client';

import {type FormEvent, useState} from 'react';
import {Check, MessageCircle} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {FormField} from '@/components/ui/FormField';
import {Select} from '@/components/ui/Select';
import {formatNGN} from '@/lib/format';
import {type LeadSubmissionResult, submitEventLead} from '@/lib/leads';
import {EVENT_PACKAGES} from '@/lib/packages';
import {useLivePackages} from '@/hooks/use-catalog-sync';
import {buildDirectWhatsAppUrl} from '@/lib/site-config';
import {
  type EventRequestInput,
  type RequestFieldKey,
  type ValidationErrors,
  validateRequestInput,
} from '@/lib/whatsapp';
import {WhatsAppReceipt} from './WhatsAppReceipt';

interface RequestFormProps {
  mode: 'quote' | 'book';
  initialPackage?: string;
  initialService?: string;
}

const EVENT_TYPE_OPTIONS = [
  {value: 'Wedding', label: 'Wedding / Engagement'},
  {value: 'Birthday', label: 'Birthday Celebration'},
  {value: 'Corporate', label: 'Corporate Event / Summit'},
  {value: 'Product Launch', label: 'Product / Brand Launch'},
  {value: 'Private Party', label: 'Private Dinner / House Party'},
  {value: 'Other', label: 'Other Occasion'},
] as const;

const GUEST_PRESETS = [50, 100, 200, 350] as const;

const SERVICE_LABEL_MAP: Record<string, string> = {
  bar: 'Mobile Cocktail Bar Service',
  juices: 'Cold-Pressed Juice Station',
  mixers: 'Mixers & Bar Liquids Supply',
  delivery: 'Chilled Delivery & Venue Setup',
};

function resolvePackageSlug(initial?: string): string {
  if (!initial) return 'signature';
  const match = EVENT_PACKAGES.find(
    (pkg) => pkg.slug.toLowerCase() === initial.toLowerCase()
  );
  return match?.slug ?? 'signature';
}

export function RequestForm({
  mode,
  initialPackage,
  initialService,
}: RequestFormProps) {
  const serviceLabel = initialService
    ? (SERVICE_LABEL_MAP[initialService.toLowerCase()] ?? initialService)
    : '';

  const [form, setForm] = useState<EventRequestInput>({
    fullName: '',
    phone: '',
    email: '',
    packageSlug: resolvePackageSlug(initialPackage),
    serviceFocus: serviceLabel,
    eventType: 'Wedding',
    eventDate: '',
    startTime: mode === 'book' ? '16:00' : '',
    guestCount: 100,
    venueLocation: '',
    notes: '',
  });

  const packages = useLivePackages(EVENT_PACKAGES);
  const [errors, setErrors] = useState<ValidationErrors<RequestFieldKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<LeadSubmissionResult | null>(null);

  const selectedPackage =
    packages.find((pkg) => pkg.slug === form.packageSlug) ??
    packages[1] ??
    EVENT_PACKAGES[1];

  const packageOptions = packages.map((pkg) => ({
    value: pkg.slug,
    label: `${pkg.name} (${pkg.guestRange})`,
  }));

  if (receipt) {
    return (
      <WhatsAppReceipt
        eyebrow={mode === 'quote' ? 'Quote Request Ready' : 'Booking Request Ready'}
        headline={
          mode === 'quote'
            ? 'Send your custom quote request on WhatsApp.'
            : 'Lock in your event bar on WhatsApp.'
        }
        description={
          mode === 'quote'
            ? 'Open WhatsApp with your event brief pre-filled so our Lagos bar concierge can reply with exact per-guest quantities and availability.'
            : 'Open WhatsApp with your date, venue, and package tier ready to confirm crew availability and deposit schedule.'
        }
        ctaLabel={
          mode === 'quote' ? 'Send Quote on WhatsApp' : 'Send Booking on WhatsApp'
        }
        result={receipt}
        onReset={() => setReceipt(null)}
        resetLabel="Edit Event Details"
      />
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateRequestInput(form, mode);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const packageLabel = `${selectedPackage.name} (${selectedPackage.guestRange})`;
      const result = await submitEventLead(mode, form, packageLabel);
      setReceipt(result);
    } catch {
      setSubmitError(
        'We could not log this request right now. Please retry or tap Chat on WhatsApp to send directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = <K extends keyof EventRequestInput>(
    field: K,
    value: EventRequestInput[K],
    errorKey?: RequestFieldKey
  ) => {
    setForm((prev) => ({...prev, [field]: value}));
    if (submitError) setSubmitError(null);
    if (errorKey && errors[errorKey]) {
      setErrors((prev) => {
        const next = {...prev};
        delete next[errorKey];
        return next;
      });
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left: Event Details Form */}
      <div className="min-w-0 lg:col-span-7">
        <Card className="p-4 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                id={`${mode}-package`}
                label="Package Tier"
                required
                options={packageOptions}
                value={form.packageSlug}
                onChange={(e) => updateField('packageSlug', e.target.value)}
              />

              <Select
                id={`${mode}-event-type`}
                label="Event Type"
                required
                options={EVENT_TYPE_OPTIONS}
                value={form.eventType}
                onChange={(e) =>
                  updateField('eventType', e.target.value, 'eventType')
                }
                error={errors.eventType}
              />
            </div>

            {form.serviceFocus && (
              <FormField
                id={`${mode}-service-focus`}
                label="Selected Service Line"
                value={form.serviceFocus}
                onChange={(e) => updateField('serviceFocus', e.target.value)}
                hint="Prefilled from your chosen service offering."
              />
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id={`${mode}-event-date`}
                label="Event Date"
                type="date"
                required
                value={form.eventDate}
                onChange={(e) =>
                  updateField('eventDate', e.target.value, 'eventDate')
                }
                error={errors.eventDate}
              />

              {mode === 'book' ? (
                <FormField
                  id="book-start-time"
                  label="Service Start Time"
                  type="time"
                  required
                  value={form.startTime ?? ''}
                  onChange={(e) =>
                    updateField('startTime', e.target.value, 'startTime')
                  }
                  error={errors.startTime}
                />
              ) : (
                <FormField
                  id="quote-venue"
                  label="Venue / Lagos Area"
                  required
                  placeholder="e.g. Victoria Island / Landmark Event Centre"
                  value={form.venueLocation}
                  onChange={(e) =>
                    updateField('venueLocation', e.target.value, 'venueLocation')
                  }
                  error={errors.venueLocation}
                />
              )}
            </div>

            {mode === 'book' && (
              <FormField
                id="book-venue"
                label="Venue Name & Lagos Neighbourhood"
                required
                placeholder="e.g. Harbour Point, Victoria Island"
                value={form.venueLocation}
                onChange={(e) =>
                  updateField('venueLocation', e.target.value, 'venueLocation')
                }
                error={errors.venueLocation}
              />
            )}

            <div>
              <FormField
                id={`${mode}-guest-count`}
                label="Estimated Guest Count"
                type="number"
                min={10}
                max={5000}
                required
                value={Number.isNaN(form.guestCount) ? '' : form.guestCount}
                onChange={(e) =>
                  updateField(
                    'guestCount',
                    e.target.value === '' ? 0 : Number(e.target.value),
                    'guestCount'
                  )
                }
                error={errors.guestCount}
              />
              <div
                className="mt-2.5 flex flex-wrap items-center gap-2"
                aria-label="Quick guest count presets"
              >
                {GUEST_PRESETS.map((preset) => {
                  const active = form.guestCount === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        updateField('guestCount', preset, 'guestCount')
                      }
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-yellow text-ink'
                          : 'border border-cream/15 bg-purple-soft/45 text-cream/85 hover:border-yellow/50'
                      }`}
                    >
                      {preset} guests
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 border-t border-cream/10 pt-5 sm:grid-cols-2">
              <FormField
                id={`${mode}-full-name`}
                label="Your Full Name"
                required
                placeholder="e.g. Tunde Bakare"
                value={form.fullName}
                onChange={(e) =>
                  updateField('fullName', e.target.value, 'fullName')
                }
                error={errors.fullName}
              />

              <FormField
                id={`${mode}-phone`}
                label="WhatsApp / Phone Number"
                type="tel"
                required
                placeholder="e.g. +234 803 840 8776"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value, 'phone')}
                error={errors.phone}
              />
            </div>

            <FormField
              id={`${mode}-email`}
              label="Email Address (Optional)"
              type="email"
              placeholder="events@company.com"
              value={form.email ?? ''}
              onChange={(e) => updateField('email', e.target.value, 'email')}
              error={errors.email}
            />

            <FormField
              id={`${mode}-notes`}
              label={
                mode === 'quote'
                  ? 'Preferred Drinks, Theme or Juice Notes'
                  : 'Bar Setup, Spirit Stock or Tasting Notes'
              }
              multiline
              rows={4}
              placeholder="Tell us favourite cocktails, zero-proof juice preferences, or whether you are supplying house spirits..."
              value={form.notes ?? ''}
              onChange={(e) => updateField('notes', e.target.value)}
            />

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-red-400/50 bg-red-950/50 px-3.5 py-2.5 text-xs leading-relaxed text-red-200"
              >
                {submitError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Preparing Request...'
                  : mode === 'quote'
                    ? 'Review WhatsApp Quote'
                    : 'Review WhatsApp Booking'}
              </span>
            </Button>
          </form>
        </Card>
      </div>

      {/* Right: Selected Package Context Card */}
      <div className="min-w-0 lg:col-span-5">
        <Card tone="purple" className="sticky top-24 p-5 sm:p-7">
          <p className="text-xs font-medium text-green">
            Selected Package Context
          </p>
          <h2 className="type-subhead mt-2 text-cream">
            {selectedPackage.name} Package
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {selectedPackage.tagline}
          </p>

          <div className="mt-5 border-y border-cream/10 py-4">
            <p className="text-xs text-muted">{selectedPackage.priceBasis}</p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-yellow sm:text-3xl">
              {selectedPackage.startingPriceNgn !== null
                ? formatNGN(selectedPackage.startingPriceNgn)
                : 'Tailored Quote'}
            </p>
            <p className="mt-1 text-xs text-green">
              {selectedPackage.guestRange} · {selectedPackage.serviceWindow}
            </p>
          </div>

          <ul className="mt-5 space-y-2.5 text-sm text-cream/90">
            {selectedPackage.inclusions.map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-green"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-cream/10 pt-5">
            <p className="text-xs leading-relaxed text-muted">
              Prefer an instant conversation without filling a form?
            </p>
            <Button
              href={buildDirectWhatsAppUrl(
                `Hello Ten10 Cocktails! I would like to discuss the ${selectedPackage.name} package for an upcoming event.`
              )}
              variant="ghost"
              size="md"
              className="mt-3 w-full"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-green"
                aria-hidden="true"
              />
              <span>Chat on WhatsApp</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

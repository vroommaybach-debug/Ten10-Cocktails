'use client';

import {type FormEvent, useState, useSyncExternalStore} from 'react';
import {ArrowRight, MessageCircle, ShoppingBag, Trash2} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {FormField} from '@/components/ui/FormField';
import {QuantityStepper} from '@/components/ui/QuantityStepper';
import {Select} from '@/components/ui/Select';
import {LAGOS_SERVICE_ZONES} from '@/lib/contact';
import {computeCartTotals, useCartStore} from '@/lib/cart-store';
import {formatNGN} from '@/lib/format';
import {type LeadSubmissionResult, submitOrderLead} from '@/lib/leads';
import {buildDirectWhatsAppUrl} from '@/lib/site-config';
import {
  type OrderCustomerInput,
  type OrderFieldKey,
  type ValidationErrors,
  validateOrderInput,
} from '@/lib/whatsapp';
import {WhatsAppReceipt} from './WhatsAppReceipt';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const DELIVERY_ZONE_OPTIONS = [
  ...LAGOS_SERVICE_ZONES.map((zone) => ({
    value: zone.name,
    label: `${zone.name} (${zone.corridor})`,
  })),
  {value: 'Outside Lagos / Destination', label: 'Outside Lagos / Destination'},
];

const INITIAL_CUSTOMER: OrderCustomerInput = {
  fullName: '',
  phone: '',
  email: '',
  deliveryArea: LAGOS_SERVICE_ZONES[0].name,
  deliveryAddress: '',
  preferredDate: '',
  preferredTime: '',
  notes: '',
};

export function OrderFlow() {
  const isClient = useIsClient();
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clear);

  const [customer, setCustomer] = useState<OrderCustomerInput>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<ValidationErrors<OrderFieldKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<LeadSubmissionResult | null>(null);

  if (!isClient) {
    return (
      <Card className="py-14 text-center">
        <p className="text-sm text-muted">Loading your drinks order...</p>
      </Card>
    );
  }

  if (receipt) {
    return (
      <WhatsAppReceipt
        eyebrow="Order Ready"
        headline="Send your drinks order to WhatsApp."
        description="Tap the yellow button below to open WhatsApp with your itemized Ten10 Cocktails order pre-filled for immediate confirmation with our Lagos bar desk."
        ctaLabel="Send Order on WhatsApp"
        result={receipt}
        onReset={() => setReceipt(null)}
        resetLabel="Back to Order"
        secondaryAction={{
          label: 'Clear Order & Start Fresh',
          onClick: () => {
            clearCart();
            setReceipt(null);
          },
        }}
      />
    );
  }

  if (items.length === 0) {
    return (
      <Card tone="purple" className="mx-auto max-w-2xl p-6 py-12 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cream/15 bg-ink/60 text-yellow">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="type-display mt-5 text-cream">
          Your drinks order is empty.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          Browse signature cocktails, cold-pressed Nigerian juices, house
          mixers, and crystal bar ice to build your delivery order.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/menu" variant="primary" size="lg">
            <span>Browse Drinks Menu</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Button>
          <Button href="/packages" variant="ghost" size="lg">
            <span>Compare Event Packages</span>
          </Button>
        </div>
      </Card>
    );
  }

  const {count, subtotalNgn} = computeCartTotals(items);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateOrderInput(customer, items);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const result = await submitOrderLead(customer, items);
      setReceipt(result);
    } catch {
      setSubmitError(
        'We could not reach our order log right now. Please try again or tap Ask Our Bar Desk below to send directly on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = <K extends keyof OrderCustomerInput>(
    field: K,
    value: OrderCustomerInput[K],
    errorKey?: OrderFieldKey
  ) => {
    setCustomer((prev) => ({...prev, [field]: value}));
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
      {/* Left: Cart Items */}
      <div className="min-w-0 space-y-4 lg:col-span-7">
        <Card className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream/10 pb-4">
            <div className="min-w-0">
              <h2 className="type-subhead text-cream">
                Selected Drinks ({count})
              </h2>
              <p className="mt-1 text-xs text-muted">
                Placeholder NGN pricing shown ahead of final WhatsApp invoice.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button href="/menu" variant="ghost" size="sm">
                Add More
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearCart}
                aria-label="Clear all items from order"
              >
                <Trash2 className="h-4 w-4 text-muted" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            </div>
          </div>

          <ul className="divide-y divide-cream/10">
            {items.map((item) => {
              const lineTotal = item.priceNgn * item.quantity;
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-muted">
                      <span className="font-medium text-green">
                        {item.category}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.unitLabel}</span>
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-cream">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs tabular-nums text-muted">
                      {formatNGN(item.priceNgn)} each
                    </p>
                  </div>

                  <div className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:w-auto sm:justify-end sm:gap-3">
                    <QuantityStepper
                      quantity={item.quantity}
                      itemName={item.name}
                      onChange={(next) => setQuantity(item.id, next)}
                    />
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <span className="text-right font-display text-base font-extrabold tabular-nums text-yellow">
                        {formatNGN(lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-cream/12 text-muted transition-colors hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-cream/12 pt-5">
            <span className="text-sm font-medium text-muted">
              Estimated Subtotal
            </span>
            <span
              data-testid="order-subtotal"
              className="font-display text-2xl font-extrabold tabular-nums text-yellow"
            >
              {formatNGN(subtotalNgn)}
            </span>
          </div>
        </Card>
      </div>

      {/* Right: Customer & Delivery Details Form */}
      <div className="min-w-0 lg:col-span-5">
        <Card tone="purple" className="p-4 sm:p-7">
          <h2 className="type-subhead text-cream">Delivery &amp; Contact</h2>
          <p className="mt-1.5 text-sm text-muted">
            We generate a structured WhatsApp order message with your delivery
            window and reference ID.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <FormField
              id="order-full-name"
              label="Full Name"
              required
              placeholder="e.g. Adaeze Okafor"
              value={customer.fullName}
              onChange={(e) =>
                updateField('fullName', e.target.value, 'fullName')
              }
              error={errors.fullName}
            />

            <FormField
              id="order-phone"
              label="WhatsApp / Phone Number"
              type="tel"
              required
              placeholder="e.g. +234 803 840 8776"
              value={customer.phone}
              onChange={(e) => updateField('phone', e.target.value, 'phone')}
              error={errors.phone}
            />

            <FormField
              id="order-email"
              label="Email (Optional)"
              type="email"
              placeholder="you@example.com"
              value={customer.email ?? ''}
              onChange={(e) => updateField('email', e.target.value, 'email')}
              error={errors.email}
            />

            <Select
              id="order-delivery-area"
              label="Lagos Delivery Corridor"
              required
              options={DELIVERY_ZONE_OPTIONS}
              value={customer.deliveryArea}
              onChange={(e) =>
                updateField('deliveryArea', e.target.value, 'deliveryArea')
              }
              error={errors.deliveryArea}
            />

            <FormField
              id="order-delivery-address"
              label="Street Address / Venue Landmark"
              required
              placeholder="e.g. 14 Admiralty Way, Lekki Phase 1"
              value={customer.deliveryAddress}
              onChange={(e) =>
                updateField('deliveryAddress', e.target.value, 'deliveryAddress')
              }
              error={errors.deliveryAddress}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="order-preferred-date"
                label="Preferred Date"
                type="date"
                required
                value={customer.preferredDate}
                onChange={(e) =>
                  updateField('preferredDate', e.target.value, 'preferredDate')
                }
                error={errors.preferredDate}
              />

              <FormField
                id="order-preferred-time"
                label="Arrival Window"
                type="time"
                value={customer.preferredTime ?? ''}
                onChange={(e) => updateField('preferredTime', e.target.value)}
              />
            </div>

            <FormField
              id="order-notes"
              label="Gate or Cup Notes (Optional)"
              multiline
              rows={3}
              placeholder="Zero-proof preferences, gate instructions, ice requests..."
              value={customer.notes ?? ''}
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

            <div className="flex flex-col gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {submitting ? 'Preparing Order...' : 'Continue to WhatsApp'}
                </span>
              </Button>
              <Button
                href={buildDirectWhatsAppUrl(
                  'Hello Ten10 Cocktails! I need assistance placing a drink order.'
                )}
                variant="ghost"
                size="md"
                className="w-full"
              >
                Ask Our Bar Desk
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

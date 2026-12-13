import type {CartItem} from '@/lib/cart-store';
import type {EventRequestInput, OrderCustomerInput} from '@/lib/whatsapp';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules constraints
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  SLUG_PATTERN: /^[a-z0-9\-]+$/,
  ORDER_REF_PATTERN: /^TEN10-O-\d{6}-\d{4}$/,
  QUOTE_REF_PATTERN: /^TEN10-Q-\d{6}-\d{4}$/,
  BOOKING_REF_PATTERN: /^TEN10-B-\d{6}-\d{4}$/,
  MAX_ORDER_ITEMS: 50,
  MAX_TOTAL_UNITS: 5000,
  MAX_GUEST_COUNT: 50000,
  MAX_WA_MESSAGE: 4000,
} as const;

export function clampString(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function sanitizeOrderDocumentPayload(params: {
  refId: string;
  customer: OrderCustomerInput;
  items: CartItem[];
  totalUnits: number;
  estimatedSubtotalNgn: number;
  whatsappMessage: string;
}) {
  const {
    refId,
    customer,
    items,
    totalUnits,
    estimatedSubtotalNgn,
    whatsappMessage,
  } = params;

  const boundedItems = items.slice(0, BLUEPRINT_LIMITS.MAX_ORDER_ITEMS).map((item) => ({
    id: clampString(item.id, 128),
    name: clampString(item.name, 140),
    category: clampString(item.category, 40),
    unitLabel: clampString(item.unitLabel, 60),
    priceNgn: Math.max(0, Math.min(100_000_000, Math.round(item.priceNgn))),
    quantity: Math.max(1, Math.min(999, Math.floor(item.quantity))),
  }));

  const payload: Record<string, unknown> = {
    refId: clampString(refId, 40),
    status: 'new',
    customerName: clampString(customer.fullName, 120),
    customerPhone: clampString(customer.phone, 30),
    deliveryArea: clampString(customer.deliveryArea, 120),
    deliveryAddress: clampString(customer.deliveryAddress, 300),
    preferredDate: clampString(customer.preferredDate, 40),
    items: boundedItems,
    totalUnits: Math.max(1, Math.min(BLUEPRINT_LIMITS.MAX_TOTAL_UNITS, Math.floor(totalUnits))),
    estimatedSubtotalNgn: Math.max(0, Math.round(estimatedSubtotalNgn)),
    whatsappMessage: clampString(whatsappMessage, BLUEPRINT_LIMITS.MAX_WA_MESSAGE),
  };

  if (customer.email?.trim()) {
    payload.customerEmail = clampString(customer.email, 160);
  }
  if (customer.preferredTime?.trim()) {
    payload.preferredTime = clampString(customer.preferredTime, 40);
  }
  if (customer.notes?.trim()) {
    payload.notes = clampString(customer.notes, 1000);
  }

  return payload;
}

export function sanitizeEventLeadDocumentPayload(params: {
  mode: 'quote' | 'book';
  refId: string;
  input: EventRequestInput;
  packageLabel: string;
  whatsappMessage: string;
}) {
  const {mode, refId, input, packageLabel, whatsappMessage} = params;

  const payload: Record<string, unknown> = {
    refId: clampString(refId, 40),
    status: 'new',
    packageSlug: clampString(input.packageSlug, 60),
    packageLabel: clampString(packageLabel, 120),
    eventType: clampString(input.eventType, 80),
    eventDate: clampString(input.eventDate, 40),
    guestCount: Math.max(10, Math.min(BLUEPRINT_LIMITS.MAX_GUEST_COUNT, Math.floor(input.guestCount))),
    venueLocation: clampString(input.venueLocation, 240),
    fullName: clampString(input.fullName, 120),
    phone: clampString(input.phone, 30),
    whatsappMessage: clampString(whatsappMessage, BLUEPRINT_LIMITS.MAX_WA_MESSAGE),
  };

  if (mode === 'book') {
    payload.startTime = clampString(input.startTime || '16:00', 40);
  }
  if (input.serviceFocus?.trim()) {
    payload.serviceFocus = clampString(input.serviceFocus, 120);
  }
  if (input.email?.trim()) {
    payload.email = clampString(input.email, 160);
  }
  if (input.notes?.trim()) {
    payload.notes = clampString(input.notes, 1200);
  }

  return payload;
}

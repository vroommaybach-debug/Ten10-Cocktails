import {computeCartTotals, type CartItem} from './cart-store';
import {formatNGN} from './format';
import {SITE_CONFIG} from './site-config';

export type LeadKind = 'order' | 'quote' | 'book';

export interface OrderCustomerInput {
  fullName: string;
  phone: string;
  email?: string;
  deliveryArea: string;
  deliveryAddress: string;
  preferredDate: string;
  preferredTime?: string;
  notes?: string;
}

export interface EventRequestInput {
  fullName: string;
  phone: string;
  email?: string;
  packageSlug: string;
  serviceFocus?: string;
  eventType: string;
  eventDate: string;
  startTime?: string;
  guestCount: number;
  venueLocation: string;
  notes?: string;
}

export type OrderFieldKey =
  | 'fullName'
  | 'phone'
  | 'email'
  | 'deliveryArea'
  | 'deliveryAddress'
  | 'preferredDate'
  | 'items';

export type RequestFieldKey =
  | 'fullName'
  | 'phone'
  | 'email'
  | 'eventType'
  | 'eventDate'
  | 'startTime'
  | 'guestCount'
  | 'venueLocation';

export type ValidationErrors<K extends string> = Partial<Record<K, string>>;

export function generateLeadRef(kind: LeadKind, date = new Date()): string {
  const prefix = kind === 'order' ? 'O' : kind === 'quote' ? 'Q' : 'B';
  const yy = String(date.getUTCFullYear()).slice(-2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TEN10-${prefix}-${yy}${mm}${dd}-${random}`;
}

export function isValidPhoneNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateOrderInput(
  input: OrderCustomerInput,
  items: CartItem[]
): ValidationErrors<OrderFieldKey> {
  const errors: ValidationErrors<OrderFieldKey> = {};

  if (items.length === 0) {
    errors.items = 'Please add at least one drink or mixer to your order.';
  }
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!isValidPhoneNumber(input.phone)) {
    errors.phone = 'Enter a valid WhatsApp or Nigerian phone number.';
  }
  if (input.email && input.email.trim().length > 0 && !isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.deliveryArea.trim()) {
    errors.deliveryArea = 'Please select your Lagos delivery corridor.';
  }
  if (input.deliveryAddress.trim().length < 5) {
    errors.deliveryAddress = 'Please enter a street address or venue landmark.';
  }
  if (!input.preferredDate.trim()) {
    errors.preferredDate = 'Please select a preferred delivery date.';
  }

  return errors;
}

export function validateRequestInput(
  input: EventRequestInput,
  mode: 'quote' | 'book'
): ValidationErrors<RequestFieldKey> {
  const errors: ValidationErrors<RequestFieldKey> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!isValidPhoneNumber(input.phone)) {
    errors.phone = 'Enter a valid WhatsApp or Nigerian phone number.';
  }
  if (input.email && input.email.trim().length > 0 && !isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.eventType.trim()) {
    errors.eventType = 'Please select an event type.';
  }
  if (!input.eventDate.trim()) {
    errors.eventDate = 'Please choose an event date.';
  }
  if (mode === 'book' && !(input.startTime && input.startTime.trim())) {
    errors.startTime = 'Please enter a bar service start time.';
  }
  if (!Number.isFinite(input.guestCount) || input.guestCount < 10) {
    errors.guestCount = 'Minimum guest estimate is 10 guests.';
  }
  if (input.venueLocation.trim().length < 3) {
    errors.venueLocation = 'Please enter your venue name or Lagos area.';
  }

  return errors;
}

export function buildOrderWhatsAppMessage(params: {
  refId: string;
  customer: OrderCustomerInput;
  items: CartItem[];
}): string {
  const {refId, customer, items} = params;
  const {count, subtotalNgn} = computeCartTotals(items);

  const itemLines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.unitLabel}) x ${item.quantity} — ${formatNGN(item.priceNgn * item.quantity)}`
  );

  const lines = [
    `*NEW ORDER — ${SITE_CONFIG.name}*`,
    `Ref: ${refId}`,
    '',
    '*Selected Drinks & Mixers:*',
    ...itemLines,
    '',
    `Total Units: ${count}`,
    `Estimated Subtotal: ${formatNGN(subtotalNgn)}`,
    '',
    '*Delivery Details:*',
    `Name: ${customer.fullName.trim()}`,
    `Phone: ${customer.phone.trim()}`,
    ...(customer.email?.trim() ? [`Email: ${customer.email.trim()}`] : []),
    `Zone: ${customer.deliveryArea.trim()}`,
    `Address: ${customer.deliveryAddress.trim()}`,
    `Date: ${customer.preferredDate.trim()}${customer.preferredTime?.trim() ? ` at ${customer.preferredTime.trim()}` : ''}`,
    ...(customer.notes?.trim() ? [`Notes: ${customer.notes.trim()}`] : []),
  ];

  return lines.join('\n');
}

export function buildQuoteWhatsAppMessage(params: {
  refId: string;
  input: EventRequestInput;
  packageLabel: string;
}): string {
  const {refId, input, packageLabel} = params;

  const lines = [
    `*EVENT QUOTE REQUEST — ${SITE_CONFIG.name}*`,
    `Ref: ${refId}`,
    '',
    `Package Tier: ${packageLabel}`,
    ...(input.serviceFocus?.trim() ? [`Service Focus: ${input.serviceFocus.trim()}`] : []),
    `Event Type: ${input.eventType.trim()}`,
    `Event Date: ${input.eventDate.trim()}`,
    `Guest Count: ${input.guestCount} guests`,
    `Venue / Area: ${input.venueLocation.trim()}`,
    '',
    '*Contact:*',
    `Name: ${input.fullName.trim()}`,
    `Phone: ${input.phone.trim()}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    ...(input.notes?.trim() ? [`Preferences: ${input.notes.trim()}`] : []),
  ];

  return lines.join('\n');
}

export function buildBookingWhatsAppMessage(params: {
  refId: string;
  input: EventRequestInput;
  packageLabel: string;
}): string {
  const {refId, input, packageLabel} = params;

  const lines = [
    `*EVENT BAR BOOKING — ${SITE_CONFIG.name}*`,
    `Ref: ${refId}`,
    '',
    `Package Tier: ${packageLabel}`,
    ...(input.serviceFocus?.trim() ? [`Service Focus: ${input.serviceFocus.trim()}`] : []),
    `Event Type: ${input.eventType.trim()}`,
    `Event Date: ${input.eventDate.trim()}`,
    `Service Start Time: ${input.startTime?.trim() || 'TBC'}`,
    `Guest Count: ${input.guestCount} guests`,
    `Venue / Area: ${input.venueLocation.trim()}`,
    '',
    '*Host Contact:*',
    `Name: ${input.fullName.trim()}`,
    `Phone: ${input.phone.trim()}`,
    ...(input.email?.trim() ? [`Email: ${input.email.trim()}`] : []),
    ...(input.notes?.trim() ? [`Bar Notes: ${input.notes.trim()}`] : []),
  ];

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.waNumber}?text=${encodeURIComponent(message)}`;
}

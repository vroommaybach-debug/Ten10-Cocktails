import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingWhatsAppMessage,
  buildOrderWhatsAppMessage,
  buildQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  generateLeadRef,
  validateOrderInput,
  validateRequestInput,
} from './whatsapp';

test('generateLeadRef formats deterministic prefixes by kind', () => {
  const sampleDate = new Date('2026-06-15T12:00:00Z');
  assert.match(generateLeadRef('order', sampleDate), /^TEN10-O-260615-\d{4}$/);
  assert.match(generateLeadRef('quote', sampleDate), /^TEN10-Q-260615-\d{4}$/);
  assert.match(generateLeadRef('book', sampleDate), /^TEN10-B-260615-\d{4}$/);
});

test('buildOrderWhatsAppMessage includes reference, NGN subtotal, and wa.me URL digits', () => {
  const msg = buildOrderWhatsAppMessage({
    refId: 'TEN10-O-260615-1010',
    customer: {
      fullName: 'Adaeze Okafor',
      phone: '+234 803 840 8776',
      deliveryArea: 'Victoria Island & Ikoyi',
      deliveryAddress: '14 Adeola Odeku Street, VI',
      preferredDate: '2026-07-04',
      preferredTime: '14:00',
    },
    items: [
      {
        id: 'chapman-reserve',
        name: 'Ten10 Signature Chapman Keg',
        category: 'Cocktails',
        unitLabel: '5L Keg',
        priceNgn: 45000,
        quantity: 2,
      },
    ],
  });

  assert.ok(msg.includes('TEN10-O-260615-1010'));
  assert.ok(msg.includes('Ten10 Signature Chapman Keg'));
  assert.ok(msg.includes('90,000'));
  assert.ok(msg.includes('14 Adeola Odeku Street, VI'));

  const url = buildWhatsAppUrl(msg);
  assert.ok(url.startsWith('https://wa.me/2348038408776?text='));
});

test('buildQuoteWhatsAppMessage and buildBookingWhatsAppMessage structure event details cleanly', () => {
  const quote = buildQuoteWhatsAppMessage({
    refId: 'TEN10-Q-260615-2020',
    packageLabel: 'Signature (80 – 150 guests)',
    input: {
      fullName: 'Tunde Bakare',
      phone: '08091234567',
      packageSlug: 'signature',
      eventType: 'Wedding',
      eventDate: '2026-08-22',
      guestCount: 150,
      venueLocation: 'Harbour Point, Victoria Island',
    },
  });
  assert.ok(quote.includes('EVENT QUOTE REQUEST'));
  assert.ok(quote.includes('150 guests'));

  const booking = buildBookingWhatsAppMessage({
    refId: 'TEN10-B-260615-3030',
    packageLabel: 'Premium (200 – 400+ guests)',
    input: {
      fullName: 'Chidinma Nwosu',
      phone: '+2348038408776',
      packageSlug: 'premium',
      eventType: 'Corporate',
      eventDate: '2026-09-10',
      startTime: '17:00',
      guestCount: 250,
      venueLocation: 'Landmark Event Centre, VI',
    },
  });
  assert.ok(booking.includes('EVENT BAR BOOKING'));
  assert.ok(booking.includes('17:00'));
});

test('validation catches missing required order and request fields', () => {
  const orderErrors = validateOrderInput(
    {
      fullName: '',
      phone: '123',
      deliveryArea: '',
      deliveryAddress: '',
      preferredDate: '',
    },
    []
  );
  assert.ok(orderErrors.items);
  assert.ok(orderErrors.fullName);
  assert.ok(orderErrors.phone);
  assert.ok(orderErrors.deliveryAddress);
  assert.ok(orderErrors.preferredDate);

  const bookErrors = validateRequestInput(
    {
      fullName: 'K',
      phone: '080',
      packageSlug: 'signature',
      eventType: 'Wedding',
      eventDate: '',
      startTime: '',
      guestCount: 4,
      venueLocation: '',
    },
    'book'
  );
  assert.ok(bookErrors.fullName);
  assert.ok(bookErrors.phone);
  assert.ok(bookErrors.eventDate);
  assert.ok(bookErrors.startTime);
  assert.ok(bookErrors.guestCount);
  assert.ok(bookErrors.venueLocation);
});

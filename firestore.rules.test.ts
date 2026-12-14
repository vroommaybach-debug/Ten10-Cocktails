import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BLUEPRINT_LIMITS,
  sanitizeEventLeadDocumentPayload,
  sanitizeOrderDocumentPayload,
} from './lib/firebase/payload-validators';

const rulesPath = path.join(process.cwd(), 'firestore.rules');
const draftPath = path.join(process.cwd(), 'DRAFT_firestore.rules');
const activeRules = fs.existsSync(rulesPath)
  ? fs.readFileSync(rulesPath, 'utf8')
  : fs.readFileSync(draftPath, 'utf8');

test('firestore rules include global default-deny catch-all and all blueprint collections', () => {
  assert.ok(activeRules.includes("rules_version = '2';"));
  assert.ok(activeRules.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));

  const blueprint = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'firebase-blueprint.json'), 'utf8')
  ) as {firestore: Record<string, unknown>};

  for (const collectionPath of Object.keys(blueprint.firestore)) {
    const rootSegment = collectionPath.split('/')[1];
    assert.ok(
      activeRules.includes(`match /${rootSegment}/`),
      `Missing match block for collection /${rootSegment}`
    );
  }
});

test('Dirty Dozen safeguards are enforced in rules source and payload sanitizers', () => {
  // Pillar 2 & 3: ID guard, email_verified check, strict keys, server timestamps
  assert.ok(activeRules.includes('function isValidId(id)'));
  assert.ok(activeRules.includes('request.auth.token.email_verified == true'));
  assert.ok(activeRules.includes('incoming().createdAt == request.time'));
  assert.ok(activeRules.includes('incoming().updatedAt == request.time'));
  assert.ok(activeRules.includes('incoming().createdAt == existing().createdAt'));

  // Pillar 6 & 8: Orders, quotes, bookings block public get/list/update/delete
  assert.match(activeRules, /match \/orders\/\{orderId\}\s*\{\s*allow get, list: if isAdmin\(\);/);
  assert.match(activeRules, /match \/quotes\/\{quoteId\}\s*\{\s*allow get, list: if isAdmin\(\);/);
  assert.match(activeRules, /match \/bookings\/\{bookingId\}\s*\{\s*allow get, list: if isAdmin\(\);/);

  // Audit logs immutable
  assert.match(activeRules, /match \/activity_logs\/\{logId\}[\s\S]*allow update, delete: if false;/);

  // Admin passcode settings protected against public access, list, and delete
  assert.match(activeRules, /match \/admin_settings\/\{settingId\}[\s\S]*allow get: if isAdmin\(\) && settingId == 'passcode';/);
  assert.match(activeRules, /match \/admin_settings\/\{settingId\}[\s\S]*allow list, delete: if false;/);
  assert.ok(activeRules.includes('function isValidAdminSetting(data, settingId)'));

  // Dirty Dozen payload truncation & status forcing
  const orderPayload = sanitizeOrderDocumentPayload({
    refId: 'TEN10-O-261213-1234',
    customer: {
      fullName: 'A'.repeat(200),
      phone: '+2348038408776',
      deliveryArea: 'Victoria Island & Ikoyi',
      deliveryAddress: '14 Admiralty Way',
      preferredDate: '2026-08-15',
      notes: 'N'.repeat(5000),
    },
    items: Array.from({length: 60}, (_, idx) => ({
      id: `item-${idx}`,
      name: 'Drink',
      category: 'Cocktails',
      unitLabel: '5L Keg',
      priceNgn: 45000,
      quantity: 1,
    })),
    totalUnits: 60,
    estimatedSubtotalNgn: 2700000,
    whatsappMessage: 'Order details message',
  });

  assert.equal(orderPayload.status, 'new');
  assert.equal((orderPayload.customerName as string).length, 120);
  assert.equal((orderPayload.notes as string).length, 1000);
  assert.equal((orderPayload.items as unknown[]).length, BLUEPRINT_LIMITS.MAX_ORDER_ITEMS);
  assert.ok(BLUEPRINT_LIMITS.ORDER_REF_PATTERN.test(orderPayload.refId as string));

  const bookingPayload = sanitizeEventLeadDocumentPayload({
    mode: 'book',
    refId: 'TEN10-B-261213-4321',
    packageLabel: 'Signature',
    whatsappMessage: 'Booking details message',
    input: {
      fullName: 'Tunde Bakare',
      phone: '+2348038408776',
      packageSlug: 'signature',
      eventType: 'Wedding',
      eventDate: '2026-09-01',
      startTime: '16:00',
      guestCount: 200,
      venueLocation: 'Harbour Point VI',
      notes: 'X'.repeat(5000),
    },
  });

  assert.equal(bookingPayload.status, 'new');
  assert.equal((bookingPayload.notes as string).length, 1200);
  assert.ok(BLUEPRINT_LIMITS.BOOKING_REF_PATTERN.test(bookingPayload.refId as string));
});

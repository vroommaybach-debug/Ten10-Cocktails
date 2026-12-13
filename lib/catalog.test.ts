import test from 'node:test';
import assert from 'node:assert/strict';
import {MENU_ITEMS, MENU_CATEGORIES} from './menu';
import {EVENT_PACKAGES} from './packages';
import {GALLERY_EVENTS, EVENT_CATEGORIES} from './events';
import {FAQ_ITEMS} from './faq';

test('menu items cover all non-All categories with unique IDs and valid prices', () => {
  const ids = new Set<string>();
  const categoriesCovered = new Set<string>();

  for (const item of MENU_ITEMS) {
    assert.equal(ids.has(item.id), false, `Duplicate menu id: ${item.id}`);
    ids.add(item.id);
    categoriesCovered.add(item.category);
    assert.ok(item.priceNgn > 0, `Invalid price for ${item.id}`);
  }

  for (const cat of MENU_CATEGORIES) {
    if (cat !== 'All') {
      assert.ok(categoriesCovered.has(cat), `Missing items for category ${cat}`);
    }
  }
});

test('event packages include Essentials, Signature, Premium, and Custom', () => {
  const names = EVENT_PACKAGES.map((pkg) => pkg.name);
  assert.deepEqual(names, ['Essentials', 'Signature', 'Premium', 'Custom']);
});

test('gallery events map to defined event categories and FAQs cover key topics', () => {
  for (const evt of GALLERY_EVENTS) {
    assert.ok(EVENT_CATEGORIES.includes(evt.eventType));
  }
  assert.ok(FAQ_ITEMS.length >= 5);
});

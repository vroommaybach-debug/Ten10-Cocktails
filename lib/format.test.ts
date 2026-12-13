import test from 'node:test';
import assert from 'node:assert/strict';
import {formatNGN} from './format';
import {computeCartTotals} from './cart-store';

test('formatNGN formats Nigerian Naira with en-NG grouping and no decimals', () => {
  const formatted = formatNGN(125000);
  assert.match(formatted, /125,000/);
  assert.equal(formatted.includes('.'), false);
});

test('formatNGN handles non-finite input safely', () => {
  const formatted = formatNGN(Number.NaN);
  assert.match(formatted, /0/);
});

test('computeCartTotals calculates count and subtotal accurately', () => {
  const totals = computeCartTotals([
    {
      id: 'chapman-5l',
      name: 'Signature Chapman Keg',
      category: 'Cocktails',
      unitLabel: '5L Keg',
      priceNgn: 45000,
      quantity: 2,
    },
    {
      id: 'pineapple-ginger',
      name: 'Fresh Pineapple Ginger',
      category: 'Juices',
      unitLabel: '5L Jar',
      priceNgn: 28000,
      quantity: 1,
    },
  ]);

  assert.equal(totals.count, 3);
  assert.equal(totals.subtotalNgn, 118000);
});

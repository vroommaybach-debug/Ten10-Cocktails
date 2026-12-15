import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_DRINKS,
  computeDrinkTransform,
  extractBottleSilhouetteSlices,
  extractStudioCutout,
} from './hero-drinks';

test('HERO_DRINKS registers all 5 user-supplied local bottle/can assets', () => {
  assert.equal(HERO_DRINKS.length, 5);
  for (const drink of HERO_DRINKS) {
    assert.ok(drink.imageSrc.startsWith('/assets/aistudio/'));
    assert.ok(drink.profile.length >= 6);
    assert.equal(drink.profile[0].y, 0);
  }
});

test('computeDrinkTransform animates in on load and keeps drinks persistently hovering on scroll', () => {
  const donJulio = HERO_DRINKS.find((d) => d.id === 'don-julio')!;
  const heineken = HERO_DRINKS.find((d) => d.id === 'heineken')!;

  const atZeroLoad = computeDrinkTransform({
    spec: donJulio,
    loadProgress: 0,
    scrollOut: 0,
    elapsed: 0,
    index: 2,
  });
  assert.equal(atZeroLoad.opacity, 0);
  assert.ok(atZeroLoad.position[1] < donJulio.restPos[1]);

  const atRest = computeDrinkTransform({
    spec: donJulio,
    loadProgress: 1,
    scrollOut: 0,
    elapsed: 0,
    index: 2,
  });
  assert.equal(atRest.opacity, 1);
  assert.ok(Math.abs(atRest.position[0] - donJulio.restPos[0]) < 0.1);
  assert.ok(Math.abs(atRest.position[1] - donJulio.restPos[1]) < 0.12);

  const atScroll = computeDrinkTransform({
    spec: heineken,
    loadProgress: 1,
    scrollOut: 1,
    elapsed: 1,
    index: 4,
  });
  // Drinks stay persistently visible around the logo rather than disappearing
  assert.equal(atScroll.opacity, 1);
  assert.ok(atScroll.position[2] > heineken.restPos[2]);
});

test('extractStudioCutout strips outer light backdrop while keeping enclosed white label opaque', () => {
  const w = 7;
  const h = 7;
  const pixels = new Uint8ClampedArray(w * h * 4);

  // Fill entire image with studio white (242,242,242,255)
  for (let i = 0; i < w * h; i++) {
    pixels[i * 4] = 242;
    pixels[i * 4 + 1] = 242;
    pixels[i * 4 + 2] = 242;
    pixels[i * 4 + 3] = 255;
  }

  // Draw enclosed dark bottle ring at (2..4, 2..4) with pure white interior label at (3,3)
  for (let y = 2; y <= 4; y++) {
    for (let x = 2; x <= 4; x++) {
      if (x === 3 && y === 3) continue; // enclosed white interior label!
      const o = (y * w + x) * 4;
      pixels[o] = 35;
      pixels[o + 1] = 18;
      pixels[o + 2] = 12;
      pixels[o + 3] = 255;
    }
  }

  const bounds = extractStudioCutout(pixels, w, h);
  assert.deepEqual(bounds, {minX: 2, minY: 2, maxX: 4, maxY: 4});

  // Outer border pixel became transparent
  assert.equal(pixels[3], 0);
  // Dark bottle perimeter stayed opaque
  const rimIdx = (2 * w + 2) * 4;
  assert.equal(pixels[rimIdx + 3], 255);
  // Enclosed white interior label stayed 100% opaque!
  const centerIdx = (3 * w + 3) * 4;
  assert.equal(pixels[centerIdx + 3], 255);
});

test('extractBottleSilhouetteSlices tracks slim neck vs wider body radius per row', () => {
  const w = 10;
  const h = 10;
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    pixels[i * 4] = 245;
    pixels[i * 4 + 1] = 245;
    pixels[i * 4 + 2] = 245;
    pixels[i * 4 + 3] = 255;
  }

  // Top neck (rows 1..3): narrow x = 4..5
  for (let y = 1; y <= 3; y++) {
    for (let x = 4; x <= 5; x++) {
      const o = (y * w + x) * 4;
      pixels[o] = 40;
      pixels[o + 1] = 20;
      pixels[o + 2] = 15;
    }
  }
  // Bottom body (rows 4..8): wide x = 2..7
  for (let y = 4; y <= 8; y++) {
    for (let x = 2; x <= 7; x++) {
      const o = (y * w + x) * 4;
      pixels[o] = 40;
      pixels[o + 1] = 20;
      pixels[o + 2] = 15;
    }
  }

  const bounds = extractStudioCutout(pixels, w, h);
  const slices = extractBottleSilhouetteSlices(pixels, w, bounds, 5);
  assert.equal(slices.length, 5);
  assert.ok(slices[0].rNorm > slices[4].rNorm);
  assert.ok(slices[4].leftU > slices[0].leftU);
  assert.ok(slices[4].rightU < slices[0].rightU);
});

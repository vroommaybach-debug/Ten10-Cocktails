export type DrinkId =
  | 'fourth-street'
  | 'guinness'
  | 'don-julio'
  | 'chamdor'
  | 'heineken';

export interface LathePoint {
  r: number;
  y: number;
}

export interface HeroDrinkSpec {
  id: DrinkId;
  name: string;
  subtitle: string;
  imageSrc: string;
  glassColor: number;
  capColor: number;
  capStyle: 'screw' | 'crown' | 'cork' | 'foil' | 'can-lid';
  metalness: number;
  roughness: number;
  /** Resting world position in the 3D stage */
  restPos: [number, number, number];
  /** Slight sculptural resting tilt (radians) */
  restRot: [number, number, number];
  /** Scale multiplier for realistic relative sizing */
  restScale: number;
  /** Staggered delay (0..1) during page-load entrance */
  loadDelay: number;
  /** Initial spin offset (radians) at load start */
  loadSpinOffset: number;
  /** Scroll-away scatter vector [dx, dy, dz] & rotation [rx, ry, rz] */
  scrollOutPos: [number, number, number];
  scrollOutRot: [number, number, number];
  profile: LathePoint[];
}

export const HERO_DRINKS: HeroDrinkSpec[] = [
  {
    id: 'fourth-street',
    name: '4th Street Red',
    subtitle: 'Natural Sweet Red Wine · 75cl',
    imageSrc:
      '/assets/aistudio/Bottle_of_red_wine_displayed_3770a54f_2K_e3df84f7.jpg',
    glassColor: 0x4f0918,
    capColor: 0x701627,
    capStyle: 'screw',
    metalness: 0.12,
    roughness: 0.16,
    restPos: [-2.12, 1.06, 0.08],
    restRot: [0.02, 0.18, 0.06],
    restScale: 0.78,
    loadDelay: 0.14,
    loadSpinOffset: -Math.PI * 0.55,
    scrollOutPos: [-0.45, 0.16, 0.25],
    scrollOutRot: [0.08, -0.32, -0.1],
    profile: [
      {r: 0.001, y: 0.0},
      {r: 0.27, y: 0.0},
      {r: 0.29, y: 0.05},
      {r: 0.29, y: 1.38},
      {r: 0.255, y: 1.56},
      {r: 0.135, y: 1.78},
      {r: 0.112, y: 1.92},
      {r: 0.112, y: 2.33},
      {r: 0.122, y: 2.35},
      {r: 0.001, y: 2.35},
    ],
  },
  {
    id: 'guinness',
    name: 'Guinness FES',
    subtitle: 'Foreign Extra Stout · 60cl',
    imageSrc:
      '/assets/aistudio/Guinness_Foreign_Extra_Stout_bottle_fe8c810e_2K_06a624ec.jpg',
    glassColor: 0x261209,
    capColor: 0x151215,
    capStyle: 'crown',
    metalness: 0.14,
    roughness: 0.24,
    restPos: [-1.9, -0.96, 0.34],
    restRot: [0.02, 0.14, 0.04],
    restScale: 0.78,
    loadDelay: 0.07,
    loadSpinOffset: -Math.PI * 0.4,
    scrollOutPos: [-0.4, -0.14, 0.34],
    scrollOutRot: [-0.06, -0.28, -0.08],
    profile: [
      {r: 0.001, y: 0.0},
      {r: 0.28, y: 0.0},
      {r: 0.3, y: 0.06},
      {r: 0.3, y: 1.12},
      {r: 0.24, y: 1.38},
      {r: 0.14, y: 1.66},
      {r: 0.11, y: 2.04},
      {r: 0.124, y: 2.08},
      {r: 0.001, y: 2.08},
    ],
  },
  {
    id: 'don-julio',
    name: 'Don Julio Reposado',
    subtitle: '100% Agave Tequila · 750ml',
    imageSrc:
      '/assets/aistudio/Don_Julio_Reposado_bottle_photog__e2165169_2K_463e5a6f.jpg',
    glassColor: 0x8f5d1a,
    capColor: 0x3b1f12,
    capStyle: 'cork',
    metalness: 0.1,
    roughness: 0.24,
    restPos: [2.14, 1.0, 0.24],
    restRot: [0.02, -0.16, -0.05],
    restScale: 0.8,
    loadDelay: 0.0,
    loadSpinOffset: Math.PI * 0.5,
    scrollOutPos: [0.44, 0.18, 0.32],
    scrollOutRot: [0.08, 0.3, 0.08],
    profile: [
      {r: 0.001, y: 0.0},
      {r: 0.45, y: 0.0},
      {r: 0.48, y: 0.08},
      {r: 0.48, y: 0.92},
      {r: 0.42, y: 1.16},
      {r: 0.24, y: 1.32},
      {r: 0.15, y: 1.42},
      {r: 0.15, y: 1.72},
      {r: 0.17, y: 1.76},
      {r: 0.001, y: 1.76},
    ],
  },
  {
    id: 'chamdor',
    name: 'Chamdor Sparkling',
    subtitle: 'Red Grape · Zero-Proof 75cl',
    imageSrc:
      '/assets/aistudio/Chamdor_sparkling_red_grape_bottle_17fee0ec_2K_a5f04ebb.jpg',
    glassColor: 0x1b3a15,
    capColor: 0xd9b24e,
    capStyle: 'foil',
    metalness: 0.18,
    roughness: 0.24,
    restPos: [1.92, -0.98, 0.16],
    restRot: [0.01, -0.16, -0.04],
    restScale: 0.78,
    loadDelay: 0.1,
    loadSpinOffset: Math.PI * 0.42,
    scrollOutPos: [0.4, -0.14, 0.28],
    scrollOutRot: [-0.06, 0.28, 0.09],
    profile: [
      {r: 0.001, y: 0.0},
      {r: 0.3, y: 0.0},
      {r: 0.33, y: 0.07},
      {r: 0.33, y: 0.92},
      {r: 0.28, y: 1.32},
      {r: 0.16, y: 1.72},
      {r: 0.12, y: 2.05},
      {r: 0.125, y: 2.3},
      {r: 0.001, y: 2.3},
    ],
  },
  {
    id: 'heineken',
    name: 'Heineken Lager',
    subtitle: 'Original Quality · 33cl Can',
    imageSrc:
      '/assets/aistudio/Heineken_beer_can_studio_photograph_4b4841c9_2K_7e0912c1.jpg',
    glassColor: 0x0e7335,
    capColor: 0xd9dfe3,
    capStyle: 'can-lid',
    metalness: 0.65,
    roughness: 0.26,
    restPos: [0.0, -1.56, 0.62],
    restRot: [0.04, -0.08, 0.03],
    restScale: 0.9,
    loadDelay: 0.18,
    loadSpinOffset: Math.PI * 0.65,
    scrollOutPos: [0.0, -0.18, 0.44],
    scrollOutRot: [0.1, 0.35, -0.05],
    profile: [
      {r: 0.001, y: 0.0},
      {r: 0.245, y: 0.0},
      {r: 0.285, y: 0.06},
      {r: 0.29, y: 1.12},
      {r: 0.258, y: 1.21},
      {r: 0.264, y: 1.24},
      {r: 0.001, y: 1.24},
    ],
  },
];

export interface DrinkTransformState {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  opacity: number;
}

export interface SilhouetteSlice {
  yNorm: number;
  leftU: number;
  rightU: number;
  rNorm: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/**
 * Pure deterministic transform math driving staggered page-load entrance,
 * continuous persistent hovering around the central hero logo, and parallax scroll-flare
 * without ever fading the drinks out.
 */
export function computeDrinkTransform(params: {
  spec: HeroDrinkSpec;
  loadProgress: number;
  scrollOut: number;
  elapsed: number;
  index: number;
  isActive?: boolean;
}): DrinkTransformState {
  const {spec, loadProgress, scrollOut, elapsed, index} = params;

  const staggeredLoad = easeOutCubic(
    (loadProgress - spec.loadDelay) / Math.max(0.2, 1 - spec.loadDelay)
  );
  const flare = easeInOutQuad(scrollOut);

  const loadOffsetY = (1 - staggeredLoad) * -1.4;
  const loadOffsetZ = (1 - staggeredLoad) * -0.7;
  const loadSpinY = (1 - staggeredLoad) * spec.loadSpinOffset;
  const loadScale = 0.68 + staggeredLoad * 0.32;

  const hoverAmp = staggeredLoad;
  const orbitX = Math.cos(elapsed * 0.95 + index * 1.35) * 0.06 * hoverAmp;
  const bobY = Math.sin(elapsed * 1.45 + index * 1.2) * 0.08 * hoverAmp;
  const bobZ = Math.sin(elapsed * 1.05 + index * 1.7) * 0.05 * hoverAmp;
  const swayZ = Math.cos(elapsed * 1.15 + index * 0.9) * 0.028 * hoverAmp;

  const x = spec.restPos[0] + orbitX + spec.scrollOutPos[0] * flare;
  const y =
    spec.restPos[1] + loadOffsetY + bobY + spec.scrollOutPos[1] * flare;
  const z =
    spec.restPos[2] + loadOffsetZ + bobZ + spec.scrollOutPos[2] * flare;

  const rx = spec.restRot[0] + spec.scrollOutRot[0] * flare;
  const ry =
    spec.restRot[1] +
    loadSpinY +
    Math.sin(elapsed * 0.85 + index * 1.1) * 0.12 * hoverAmp +
    spec.scrollOutRot[1] * flare;
  const rz = spec.restRot[2] + swayZ + spec.scrollOutRot[2] * flare;

  const scale = spec.restScale * loadScale;
  const opacity = clamp01(staggeredLoad);

  return {
    position: [x, y, z],
    rotation: [rx, ry, rz],
    scale: Math.max(0.05, scale),
    opacity,
  };
}

/**
 * Removes uniform light-studio cyclorama backdrop via border-seeded BFS flood fill
 * plus edge halo cleanup, returning tight foreground bounds while keeping inner
 * white bottle labels 100% opaque.
 */
export function extractStudioCutout(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): {minX: number; minY: number; maxX: number; maxY: number} {
  const total = width * height;
  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Sample outer corner studio tone so slightly warm/cool seamless cycloramas strip cleanly
  const cornerCoords = [
    [0, 0],
    [Math.max(0, width - 1), 0],
    [0, Math.max(0, height - 1)],
    [Math.max(0, width - 1), Math.max(0, height - 1)],
  ];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [cx, cy] of cornerCoords) {
    const co = (cy * width + cx) * 4;
    sumR += pixels[co];
    sumG += pixels[co + 1];
    sumB += pixels[co + 2];
  }
  const bgR = sumR / 4;
  const bgG = sumG / 4;
  const bgB = sumB / 4;

  const isStudioBackdropPixel = (idx: number): boolean => {
    const o = idx * 4;
    const r = pixels[o];
    const g = pixels[o + 1];
    const b = pixels[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    const luma = (r * 299 + g * 587 + b * 114) / 1000;
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    return (
      (luma >= 162 && chroma <= 38) ||
      (dist <= 48 && luma >= 140 && chroma <= 42)
    );
  };

  const enqueue = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isStudioBackdropPixel(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < width) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < height) enqueue(x, y + 1);
  }

  // Strip 1px pale studio anti-aliased halo hugging the foreground edge
  const fringeIndices: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (isBg[idx]) continue;
      const touchesBg =
        (x > 0 && isBg[idx - 1]) ||
        (x + 1 < width && isBg[idx + 1]) ||
        (y > 0 && isBg[idx - width]) ||
        (y + 1 < height && isBg[idx + width]);
      if (!touchesBg) continue;
      const o = idx * 4;
      const r = pixels[o];
      const g = pixels[o + 1];
      const b = pixels[o + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const luma = (r * 299 + g * 587 + b * 114) / 1000;
      if (luma >= 134 && chroma <= 40) {
        fringeIndices.push(idx);
      }
    }
  }
  for (const idx of fringeIndices) {
    isBg[idx] = 1;
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * 4;
      if (isBg[idx]) {
        pixels[o + 3] = 0;
      } else {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return {minX: 0, minY: 0, maxX: width - 1, maxY: height - 1};
  }

  return {minX, minY, maxX, maxY};
}

/**
 * Measures the exact per-height silhouette of the isolated bottle/can pixels so
 * the 3D mesh hugs the true contour cleanly without generic capsule bulge.
 */
export function extractBottleSilhouetteSlices(
  pixels: Uint8ClampedArray,
  width: number,
  bounds: {minX: number; minY: number; maxX: number; maxY: number},
  sliceCount = 28
): SilhouetteSlice[] {
  const cropW = Math.max(1, bounds.maxX - bounds.minX + 1);
  const cropH = Math.max(1, bounds.maxY - bounds.minY + 1);
  const slices: SilhouetteSlice[] = [];

  for (let i = 0; i < sliceCount; i++) {
    const yNorm = i / Math.max(1, sliceCount - 1);
    const py = Math.min(
      bounds.maxY,
      Math.max(bounds.minY, Math.round(bounds.maxY - yNorm * (cropH - 1)))
    );

    let rowLeft = bounds.maxX;
    let rowRight = bounds.minX;
    let found = false;

    for (let px = bounds.minX; px <= bounds.maxX; px++) {
      const alpha = pixels[(py * width + px) * 4 + 3];
      if (alpha >= 64) {
        if (!found) {
          rowLeft = px;
          found = true;
        }
        rowRight = px;
      }
    }

    if (!found) {
      rowLeft = bounds.minX;
      rowRight = bounds.maxX;
    }

    const leftU = (rowLeft - bounds.minX) / cropW;
    const rightU = Math.max(leftU + 0.04, (rowRight + 1 - bounds.minX) / cropW);
    const spanPx = Math.max(4, rowRight - rowLeft + 1);
    const rNorm = Math.max(0.025, spanPx / (2 * cropH));

    slices.push({
      yNorm,
      leftU: clamp01(leftU),
      rightU: clamp01(rightU),
      rNorm,
    });
  }

  return slices;
}

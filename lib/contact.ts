export interface ServiceZone {
  id: string;
  name: string;
  corridor: 'Island' | 'Mainland' | 'Destination';
  dispatchWindow: string;
  notes: string;
  xPercent: number;
  yPercent: number;
}

export const LAGOS_SERVICE_ZONES: ServiceZone[] = [
  {
    id: 'vi-ikoyi',
    name: 'Victoria Island & Ikoyi',
    corridor: 'Island',
    dispatchWindow: '45 – 75 mins cold-chain dispatch',
    notes: 'Priority core zone for hotel ballrooms, courtyard weddings, and rooftops.',
    xPercent: 54,
    yPercent: 64,
  },
  {
    id: 'lekki-phase-1',
    name: 'Lekki Phase 1 & Oniru',
    corridor: 'Island',
    dispatchWindow: '45 – 75 mins cold-chain dispatch',
    notes: 'Ideal for marquee receptions, beach clubs, and private residences.',
    xPercent: 69,
    yPercent: 66,
  },
  {
    id: 'chevron-ajah',
    name: 'Chevron, VGC & Ajah',
    corridor: 'Island',
    dispatchWindow: '75 – 105 mins cold-chain dispatch',
    notes: 'Scheduled early arrival windows ahead of Lekki-Epe traffic peaks.',
    xPercent: 84,
    yPercent: 69,
  },
  {
    id: 'ikeja-gra',
    name: 'Ikeja GRA, Maryland & Ogba',
    corridor: 'Mainland',
    dispatchWindow: '60 – 90 mins cold-chain dispatch',
    notes: 'Full bar rigging and dispenser keg drops across Mainland venues.',
    xPercent: 34,
    yPercent: 28,
  },
  {
    id: 'yaba-surulere',
    name: 'Yaba, Surulere & Gbagada',
    corridor: 'Mainland',
    dispatchWindow: '50 – 80 mins cold-chain dispatch',
    notes: 'Fast central bridge access for corporate studios and private parties.',
    xPercent: 40,
    yPercent: 46,
  },
];

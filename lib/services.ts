import type {ServiceOffering} from './types';

// PLACEHOLDER: Confirm final Lagos service zone boundaries and lead times with operations.
export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'mobile-bar-service',
    index: '01',
    title: 'Mobile Cocktail Bar Service',
    subtitle: 'Full counter, uniformed bartenders, glassware, and high-speed pours',
    description:
      'We bring a self-contained cocktail bar directly to your venue in Victoria Island, Ikoyi, Lekki, or the Mainland. Every bar arrives stocked with balanced syrups, purified ice, clean tools, and mixologists trained for high-volume Nigerian hospitality.',
    highlights: [
      'Modular bar fronts styled to complement your event palette',
      'Pre-batched precision paired with live shaking and garnish finish',
      'Zero-proof mocktail parity so every guest enjoys a true 10/10 pour',
    ],
    ctaLabel: 'Book Bar Service',
    ctaHref: '/book?service=bar',
  },
  {
    id: 'fresh-juice-stations',
    index: '02',
    title: 'Cold-Pressed Juice Stations',
    subtitle: 'Pressed same morning with zero artificial flavours or concentrates',
    description:
      'Designed for welcome receptions, brunches, wellness launches, and family-friendly celebrations. Crisp glass dispensers keep pineapple-ginger, cucumber-mint, and hibiscus blends ice-cold without watery dilution.',
    highlights: [
      'Same-morning cold extraction in hygienic prep kitchens',
      'Chilled stainless-core dispensers that stay crisp for hours',
      'Custom flavour pairings tailored to Nigerian seasonal fruits',
    ],
    ctaLabel: 'Request Juice Quote',
    ctaHref: '/quote?service=juices',
  },
  {
    id: 'mixers-and-liquids',
    index: '03',
    title: 'Mixers & Bar Liquids Supply',
    subtitle: 'House-crafted mixers, syrups, dehydrated garnishes & purified ice',
    description:
      'Already bringing your own spirits or hosting a VIP table lounge? Order our bartender-grade sour bases, spiced ginger mixers, custom reductions, and food-grade ice crates in bulk.',
    highlights: [
      'Sealed 1L and 5L vessels built for quick highball service',
      'Eliminates inconsistent last-minute supermarket mixer runs',
      'Order straight from our Menu with instant WhatsApp confirmation',
    ],
    ctaLabel: 'Order Mixers & Liquids',
    ctaHref: '/menu?category=Mixers',
  },
  {
    id: 'delivery-and-setup',
    index: '04',
    title: 'Chilled Delivery & Venue Setup',
    subtitle: 'Insulated transit across Lagos with on-time rigging and clean wrap-up',
    description:
      'Whether you need chilled kegs dropped off at your gate or a full bar crew arriving two hours before doors open, our dispatch team tracks traffic windows across Island and Mainland routes so service starts on schedule.',
    highlights: [
      'Insulated cold-chain containers maintain serve temperature',
      'Coordinated arrival with your event planner and venue security',
      'Spotless post-event breakdown leaving your venue clean',
    ],
    ctaLabel: 'Plan Delivery & Setup',
    ctaHref: '/book',
  },
];

import type {EventCategory, GalleryEventItem} from './types';

export const EVENT_CATEGORIES: readonly ('All' | EventCategory)[] = [
  'All',
  'Weddings',
  'Birthdays',
  'Corporate',
  'Launches',
  'Private Parties',
];

// PLACEHOLDER: Replace sample event case studies with verified client photographs
// and approved post-event highlights via Phase 5 Admin.
export const GALLERY_EVENTS: GalleryEventItem[] = [
  {
    id: 'vi-courtyard-wedding',
    slug: 'vi-courtyard-wedding',
    title: 'Courtyard Reception & Welcome Bar',
    eventType: 'Weddings',
    location: 'Victoria Island, Lagos',
    guestCountLabel: '320 guests',
    summary:
      'Dual-island mobile bar setup serving chilled welcome chapmans during guest arrival followed by four signature evening cocktails and a dedicated zero-proof juice tap.',
    poursServed: ['Lagos Sunset Chapman', 'Lekki Velvet Sour', 'Pineapple Ginger'],
    outcomeMetric: '900+ pours delivered across 6 hours with zero bar queues',
    accentTone: 'purple',
    sortOrder: 1,
  },
  {
    id: 'ikoyi-milestone-40th',
    slug: 'ikoyi-milestone-40th',
    title: 'Poolside 40th Evening Celebration',
    eventType: 'Birthdays',
    location: 'Ikoyi, Lagos',
    guestCountLabel: '110 guests',
    summary:
      'Bespoke poolside cocktail bar featuring custom menu naming, fresh passionfruit mojitos, and a late-night ginger highball station.',
    poursServed: ['Island Passion Mojito', 'Charred Pineapple Margarita', 'House Ginger Mixer'],
    outcomeMetric: '4 bespoke pours · 5 hours continuous poolside service',
    accentTone: 'yellow',
    sortOrder: 2,
  },
  {
    id: 'fintech-townhall-lekki',
    slug: 'fintech-townhall-lekki',
    title: 'Annual Leadership Summit & Mixer',
    eventType: 'Corporate',
    location: 'Lekki Phase 1, Lagos',
    guestCountLabel: '180 guests',
    summary:
      'Daytime cold-pressed hydration station transitioning smoothly at 5:30 PM into an executive networking cocktail hour.',
    poursServed: ['Emerald Cucumber Mint', 'Watermelon Hibiscus Fresca', 'Lagos Sunset Chapman'],
    outcomeMetric: 'Day-to-evening bar flip completed in under 20 minutes',
    accentTone: 'green',
    sortOrder: 3,
  },
  {
    id: 'flagship-atelier-launch',
    slug: 'flagship-atelier-launch',
    title: 'Flagship Showroom Opening Night',
    eventType: 'Launches',
    location: 'Victoria Island, Lagos',
    guestCountLabel: '140 guests',
    summary:
      'Editorial monochrome bar counter serving colour-matched botanical cocktails and clarified citrus spritzes for press and VIP collectors.',
    poursServed: ['Lekki Velvet Sour', 'Botanical Citrus Spritz', 'Sparkling Hibiscus'],
    outcomeMetric: '3 colour-matched signature serves · 100% zero-spill glassware',
    accentTone: 'purple',
    sortOrder: 4,
  },
  {
    id: 'ikeja-private-dinner',
    slug: 'ikeja-private-dinner',
    title: 'Private Garden Supper & Tasting',
    eventType: 'Private Parties',
    location: 'Ikeja GRA, Lagos',
    guestCountLabel: '45 guests',
    summary:
      'Intimate Essentials drop-off with pre-batched 5L dispenser kegs, crystal bar ice, and pairing cards for a five-course outdoor dinner.',
    poursServed: ['Lagos Sunset Chapman', 'Cold-Pressed Pineapple Ginger', 'Garnish Pack'],
    outcomeMetric: 'Delivered 90 mins pre-dinner · chilled for 5+ hours',
    accentTone: 'green',
    sortOrder: 5,
  },
];

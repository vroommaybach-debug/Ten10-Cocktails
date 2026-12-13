import type {MenuCategory, MenuItem} from './types';

export const MENU_CATEGORIES: readonly ('All' | MenuCategory)[] = [
  'All',
  'Cocktails',
  'Juices',
  'Mixers',
  'Liquids',
];

// PLACEHOLDER: Replace sample menu items, serving estimates, and NGN placeholder prices
// with your approved rate card or manage directly in the Admin Menu Manager (Phase 5).
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'lagos-sunset-chapman',
    slug: 'lagos-sunset-chapman',
    name: 'Lagos Sunset Chapman',
    category: 'Cocktails',
    shortNote: 'House bitters · Citrus zest · Cucumber ribbon',
    description:
      'A crisp Nigerian classic rebalanced with cold-pressed citrus, house hibiscus reduction, and aromatic bitters — zero syrupy aftertaste.',
    tastingNotes: ['Blood orange', 'Cucumber', 'Aromatic spice'],
    unitLabel: '5L Dispenser Keg',
    servingsEstimate: '25–30 pours',
    priceNgn: 45000, // PLACEHOLDER PRICE
    featured: true,
    available: true,
    sortOrder: 1,
    accentTone: 'purple',
  },
  {
    id: 'island-passion-mojito',
    slug: 'island-passion-mojito',
    name: 'Island Passion Mojito',
    category: 'Cocktails',
    shortNote: 'Fresh mint · Passionfruit · White rum or zero-proof',
    description:
      'Garden mint muddled with tart passionfruit pulp and bright lime. Available as full-spirit or crisp zero-proof mocktail batch.',
    tastingNotes: ['Passionfruit', 'Garden mint', 'Key lime'],
    unitLabel: '5L Dispenser Keg',
    servingsEstimate: '25–30 pours',
    priceNgn: 58000, // PLACEHOLDER PRICE
    featured: true,
    available: true,
    sortOrder: 2,
    accentTone: 'green',
  },
  {
    id: 'lekki-velvet-sour',
    slug: 'lekki-velvet-sour',
    name: 'Lekki Velvet Sour',
    category: 'Cocktails',
    shortNote: 'Zobo hibiscus · Aged bourbon · Lemon oleo',
    description:
      'Slow-steeped zobo flowers balanced with bright lemon oleo saccharum and warm spice notes for evening receptions and VIP tables.',
    tastingNotes: ['Spiced hibiscus', 'Meyer lemon', 'Oak'],
    unitLabel: '5L Dispenser Keg',
    servingsEstimate: '25–30 pours',
    priceNgn: 65000, // PLACEHOLDER PRICE
    featured: true,
    available: true,
    sortOrder: 3,
    accentTone: 'yellow',
  },
  {
    id: 'palms-pineapple-margarita',
    slug: 'palms-pineapple-margarita',
    name: 'Charred Pineapple Margarita',
    category: 'Cocktails',
    shortNote: 'Roasted pineapple · Agave · Sea-salt lime',
    description:
      'Caramelised Nigerian sweet pineapple pressed with fresh lime juice and balanced tequila spirit for outdoor daytime parties.',
    tastingNotes: ['Roasted pineapple', 'Crisp agave', 'Lime'],
    unitLabel: '5L Dispenser Keg',
    servingsEstimate: '25–30 pours',
    priceNgn: 62000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 4,
    accentTone: 'yellow',
  },
  {
    id: 'cold-pressed-pineapple-ginger',
    slug: 'cold-pressed-pineapple-ginger',
    name: 'Cold-Pressed Pineapple Ginger',
    category: 'Juices',
    shortNote: '100% raw fruit · Zero added sugar · Pressed same day',
    description:
      'Ripe sweet pineapple pressed cold with fiery Nigerian ginger root for welcome drinks, bridal suites, and breakfast meetings.',
    tastingNotes: ['Sweet pineapple', 'Fresh ginger kick'],
    unitLabel: '5L Chilled Jar',
    servingsEstimate: '25 glasses',
    priceNgn: 28000, // PLACEHOLDER PRICE
    featured: true,
    available: true,
    sortOrder: 5,
    accentTone: 'yellow',
  },
  {
    id: 'emerald-cucumber-mint-cooler',
    slug: 'emerald-cucumber-mint-cooler',
    name: 'Emerald Cucumber Mint Cooler',
    category: 'Juices',
    shortNote: 'Green apple · Cucumber · Mint · Lime',
    description:
      'Ultra-refreshing green hydration blend built for humid Lagos afternoons, wellness activations, and daytime garden ceremonies.',
    tastingNotes: ['Crisp cucumber', 'Green apple', 'Cool mint'],
    unitLabel: '5L Chilled Jar',
    servingsEstimate: '25 glasses',
    priceNgn: 30000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 6,
    accentTone: 'green',
  },
  {
    id: 'watermelon-hibiscus-fresca',
    slug: 'watermelon-hibiscus-fresca',
    name: 'Watermelon Hibiscus Fresca',
    category: 'Juices',
    shortNote: 'Cold-pressed melon · Light zobo · Citrus',
    description:
      'Naturally sweet ruby watermelon folded into lightly steeped hibiscus tea and fresh lime for crowd-pleasing alcohol-free service.',
    tastingNotes: ['Watermelon', 'Tart hibiscus', 'Lime zest'],
    unitLabel: '5L Chilled Jar',
    servingsEstimate: '25 glasses',
    priceNgn: 26000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 7,
    accentTone: 'purple',
  },
  {
    id: 'house-spiced-ginger-beer-mixer',
    slug: 'house-spiced-ginger-beer-mixer',
    name: 'House Spiced Ginger Mixer',
    category: 'Mixers',
    shortNote: 'Small-batch · Ready for dark rum, whiskey & gin',
    description:
      'Concentrated, aromatic ginger and botanical citrus mixer engineered for effortless bottle-table pairing and mobile bar speed.',
    tastingNotes: ['Zesty ginger', 'Clove', 'Calamansi citrus'],
    unitLabel: '6 x 1L Bottles',
    servingsEstimate: '36–40 highballs',
    priceNgn: 24000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 8,
    accentTone: 'yellow',
  },
  {
    id: 'botanical-citrus-sour-mix',
    slug: 'botanical-citrus-sour-mix',
    name: 'Botanical Citrus & Oleo Mix',
    category: 'Mixers',
    shortNote: 'Clarified lemon-lime · Cane syrup · Zero artificial dye',
    description:
      'Bartender-grade citrus base pressed from fresh limes and lemons with cold-extracted peel oils so house spirits shine cleanly.',
    tastingNotes: ['Bright lime', 'Lemon oil', 'Clean cane'],
    unitLabel: '6 x 1L Bottles',
    servingsEstimate: '45 cocktails',
    priceNgn: 22000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 9,
    accentTone: 'green',
  },
  {
    id: 'custom-syrup-liquid-trio',
    slug: 'custom-syrup-liquid-trio',
    name: 'Artisan Bar Syrups & Garnish Pack',
    category: 'Liquids',
    shortNote: 'Passionfruit · Spiced Zobo · Demerara + Dehydrated Citrus',
    description:
      'Bar-ready liquid essentials including three house reduction syrups and vacuum-sealed dehydrated lime, orange, and pineapple wheels.',
    tastingNotes: ['Passionfruit', 'Hibiscus', 'Toasted cane'],
    unitLabel: '3 x 750ml + 60 Garnishes',
    servingsEstimate: '60+ drinks',
    priceNgn: 32000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 10,
    accentTone: 'purple',
  },
  {
    id: 'crystal-block-ice-chilled-crate',
    slug: 'crystal-block-ice-chilled-crate',
    name: 'Purified Bar Ice & Chilled Water Crate',
    category: 'Liquids',
    shortNote: 'Food-grade filtered ice · Insulated delivery',
    description:
      'Slow-melting crystal bar ice paired with chilled sparkling and still table liquids to keep every pour crisp throughout your event.',
    tastingNotes: ['Purified ice', 'Zero cloudiness'],
    unitLabel: '40kg Insulated Crate',
    servingsEstimate: '80–100 guests',
    priceNgn: 18000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 11,
    accentTone: 'green',
  },
];

import type {MenuCategory, MenuItem} from './types';

export const MENU_CATEGORIES: readonly ('All' | MenuCategory)[] = [
  'All',
  'Cocktails',
  'Juices',
  'Mixers',
  'Liquids',
];

export function getBarTickerItems(items: MenuItem[] = MENU_ITEMS): MenuItem[] {
  const barAdditions = items.filter(
    (item) =>
      item.available &&
      Boolean(item.image) &&
      item.image!.startsWith('/assets/bar/')
  );
  const source =
    barAdditions.length > 0
      ? barAdditions
      : items.filter((item) => item.available && Boolean(item.image));

  return [...source].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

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
  {
    id: 'don-julio-reposado',
    slug: 'don-julio-reposado',
    name: 'Don Julio Reposado Tequila',
    category: 'Liquids',
    shortNote: '100% Blue Agave · Oak-aged 8 months · 750ml Bottle',
    description:
      'Golden amber reposado tequila aged in white oak barrels with warm honey, vanilla, and toasted agave depth for VIP tables and premium event bars.',
    tastingNotes: ['Toasted oak', 'Warm agave', 'Vanilla spice'],
    unitLabel: '750ml Bottle',
    servingsEstimate: '15–18 pours',
    priceNgn: 95000, // PLACEHOLDER PRICE
    featured: true,
    available: true,
    sortOrder: 12,
    accentTone: 'yellow',
    image:
      '/assets/aistudio/Don_Julio_Reposado_bottle_photog__e2165169_2K_463e5a6f.jpg',
  },
  {
    id: 'fourth-street-sweet-red',
    slug: 'fourth-street-sweet-red',
    name: '4th Street Natural Sweet Red Wine',
    category: 'Liquids',
    shortNote: 'Natural sweet red wine · Chilled serve · 75cl Bottle',
    description:
      'Easy-drinking natural sweet red wine brimming with ripe berry and blackcurrant notes — a crowd favourite for reception tables and relaxed toasts.',
    tastingNotes: ['Ripe berry', 'Blackcurrant', 'Soft sweetness'],
    unitLabel: '75cl Bottle',
    servingsEstimate: '5–6 glasses',
    priceNgn: 12000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 13,
    accentTone: 'purple',
    image:
      '/assets/aistudio/Bottle_of_red_wine_displayed_3770a54f_2K_e3df84f7.jpg',
  },
  {
    id: 'chamdor-sparkling-red-grape',
    slug: 'chamdor-sparkling-red-grape',
    name: 'Chamdor Sparkling Red Grape',
    category: 'Liquids',
    shortNote: 'Zero-proof · Crisp sparkling grape · 75cl Bottle',
    description:
      'Celebratory non-alcoholic sparkling red grape beverage crafted for alcohol-free toasts, family tables, and daytime receptions.',
    tastingNotes: ['Sweet red grape', 'Fine fizz', 'Zero-proof'],
    unitLabel: '75cl Bottle',
    servingsEstimate: '5–6 flutes',
    priceNgn: 14000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 14,
    accentTone: 'yellow',
    image:
      '/assets/aistudio/Chamdor_sparkling_red_grape_bottle_17fee0ec_2K_a5f04ebb.jpg',
  },
  {
    id: 'guinness-foreign-extra-stout',
    slug: 'guinness-foreign-extra-stout',
    name: 'Guinness Foreign Extra Stout',
    category: 'Liquids',
    shortNote: 'Bold roasted stout · Ice-cold serve · Crate of 12 x 60cl',
    description:
      'Rich, full-bodied dark stout brewed with roasted barley and crisp hops, delivered chilled and bar-ready for evening receptions.',
    tastingNotes: ['Roasted barley', 'Dark cocoa', 'Crisp hop finish'],
    unitLabel: 'Crate (12 x 60cl)',
    servingsEstimate: '12 bottles',
    priceNgn: 26000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 15,
    accentTone: 'purple',
    image:
      '/assets/aistudio/Guinness_Foreign_Extra_Stout_bottle_fe8c810e_2K_06a624ec.jpg',
  },
  {
    id: 'heineken-lager-can',
    slug: 'heineken-lager-can',
    name: 'Heineken Original Lager',
    category: 'Liquids',
    shortNote: 'Crisp European lager · Chilled cans · Pack of 24 x 33cl',
    description:
      'Refreshing golden lager brewed with pure malt and signature yeast, supplied ice-cold in sleek 33cl cans for fast open-bar service.',
    tastingNotes: ['Clean malt', 'Crisp hops', 'Light body'],
    unitLabel: 'Pack (24 x 33cl)',
    servingsEstimate: '24 cans',
    priceNgn: 32000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 16,
    accentTone: 'green',
    image:
      '/assets/aistudio/Heineken_beer_can_studio_photograph_4b4841c9_2K_7e0912c1.jpg',
  },
  {
    id: 'hennessy-vs-cognac',
    slug: 'hennessy-vs-cognac',
    name: 'Hennessy Very Special Cognac',
    category: 'Liquids',
    shortNote: 'French oak cognac · Bold vanilla & berry · 70cl Bottle',
    description:
      'Iconic Very Special cognac aged in new French Limousin oak barrels with toasted hazelnut, red berry, and smooth vanilla notes for VIP tables.',
    tastingNotes: ['Toasted oak', 'Vanilla', 'Warm spice'],
    unitLabel: '70cl Bottle & Gift Box',
    servingsEstimate: '14–16 pours',
    priceNgn: 98000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 17,
    accentTone: 'yellow',
    image: '/assets/bar/hennessy-vs-cognac.jpg',
  },
  {
    id: 'martell-blue-swift-vsop',
    slug: 'martell-blue-swift-vsop',
    name: 'Martell Blue Swift VSOP',
    category: 'Liquids',
    shortNote: 'VSOP cognac finished in bourbon casks · 70cl Bottle',
    description:
      'Smooth Martell VSOP cognac finished in Kentucky bourbon barrels for signature caramelised plum, ginger, and toasted oak richness.',
    tastingNotes: ['Bourbon cask', 'Candied plum', 'Toasted oak'],
    unitLabel: '70cl Bottle',
    servingsEstimate: '14–16 pours',
    priceNgn: 125000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 18,
    accentTone: 'purple',
    image: '/assets/bar/martell-blue-swift-vsop.jpg',
  },
  {
    id: 'moet-chandon-brut-imperial',
    slug: 'moet-chandon-brut-imperial',
    name: 'Moët & Chandon Brut Impérial',
    category: 'Liquids',
    shortNote: 'Classic French Champagne · Crisp green apple · 75cl Bottle',
    description:
      'Vibrant, celebratory French champagne layered with green apple, citrus blossom, and fine mineral effervescence for wedding toasts and VIP hosts.',
    tastingNotes: ['Green apple', 'Brioche', 'Crisp citrus'],
    unitLabel: '75cl Bottle',
    servingsEstimate: '5–6 flutes',
    priceNgn: 135000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 19,
    accentTone: 'yellow',
    image: '/assets/bar/moet-chandon-brut-imperial.jpg',
  },
  {
    id: 'johnnie-walker-black-label',
    slug: 'johnnie-walker-black-label',
    name: 'Johnnie Walker Black Label 12 Year',
    category: 'Liquids',
    shortNote: '12-Year blended Scotch whisky · Velvet smoke · 70cl Bottle',
    description:
      'Rich 12-year-old Scotch blended from Speyside, Highland, and Islay whiskies with dark fruit, sweet vanilla, and signature peat smoke.',
    tastingNotes: ['Dark fruit', 'Sweet vanilla', 'Warm smoke'],
    unitLabel: '70cl Bottle',
    servingsEstimate: '14–16 pours',
    priceNgn: 62000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 20,
    accentTone: 'yellow',
    image: '/assets/bar/johnnie-walker-black-label.jpg',
  },
  {
    id: 'jameson-irish-whiskey',
    slug: 'jameson-irish-whiskey',
    name: 'Jameson Irish Whiskey',
    category: 'Liquids',
    shortNote: 'Triple distilled · Smooth sherry & vanilla · 70cl Bottle',
    description:
      'Silky triple-distilled Irish whiskey with light floral spice, nutty sherry notes, and sweet vanilla — ideal neat, on the rocks, or with ginger.',
    tastingNotes: ['Sweet vanilla', 'Light spice', 'Toasted wood'],
    unitLabel: '70cl Bottle',
    servingsEstimate: '14–16 pours',
    priceNgn: 48000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 21,
    accentTone: 'green',
    image: '/assets/bar/jameson-irish-whiskey.jpg',
  },
  {
    id: 'baileys-original-irish-cream',
    slug: 'baileys-original-irish-cream',
    name: 'Baileys Original Irish Cream',
    category: 'Liquids',
    shortNote: 'Velvety Irish dairy cream & whiskey · 70cl Bottle',
    description:
      'Decadent blend of aged Irish whiskey, fresh dairy cream, cocoa, and vanilla for dessert bars, espresso martinis, and cocktail receptions.',
    tastingNotes: ['Rich cocoa', 'Irish cream', 'Vanilla'],
    unitLabel: '70cl Bottle',
    servingsEstimate: '14–16 pours',
    priceNgn: 38000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 22,
    accentTone: 'purple',
    image: '/assets/bar/baileys-original-irish-cream.jpg',
  },
  {
    id: 'andre-brut-champagne',
    slug: 'andre-brut-champagne',
    name: 'André Brut California Champagne',
    category: 'Liquids',
    shortNote: 'Dry crisp sparkling wine · Chilled toasts · 750ml Bottle',
    description:
      'Light, refreshing Brut sparkling wine with crisp green apple and lemon notes tailored for bridal showers, mimosas, and open-bar toasts.',
    tastingNotes: ['Green apple', 'Lemon zest', 'Dry fizz'],
    unitLabel: '750ml Bottle',
    servingsEstimate: '5–6 flutes',
    priceNgn: 18500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 23,
    accentTone: 'yellow',
    image: '/assets/bar/andre-brut-champagne.jpg',
  },
  {
    id: 'four-cousins-natural-sweet-red',
    slug: 'four-cousins-natural-sweet-red',
    name: 'Four Cousins Natural Sweet Red',
    category: 'Liquids',
    shortNote: 'South African sweet red wine · Plum & strawberry · 75cl',
    description:
      'Smooth, fruity natural sweet red wine brimming with ripe plum and crushed strawberry flavours, served chilled across dinner tables.',
    tastingNotes: ['Ripe plum', 'Strawberry', 'Velvet finish'],
    unitLabel: '75cl Bottle',
    servingsEstimate: '5–6 glasses',
    priceNgn: 16500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 24,
    accentTone: 'purple',
    image: '/assets/bar/four-cousins-natural-sweet-red.jpg',
  },
  {
    id: 'smirnoff-ice-double-black',
    slug: 'smirnoff-ice-double-black',
    name: 'Smirnoff Ice Double Black',
    category: 'Liquids',
    shortNote: 'Vodka & guarana ready-to-drink · Pack of 24 x 33cl Cans',
    description:
      'Crisp, high-energy vodka mixed drink infused with bright guarana and soda fizz, delivered chilled in sleek 33cl cans for fast open bars.',
    tastingNotes: ['Crisp vodka', 'Guarana lift', 'Sharp fizz'],
    unitLabel: 'Pack (24 x 33cl Cans)',
    servingsEstimate: '24 cans',
    priceNgn: 29000, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 25,
    accentTone: 'purple',
    image: '/assets/bar/smirnoff-ice-double-black.jpg',
  },
  {
    id: 'trophy-lager-beer',
    slug: 'trophy-lager-beer',
    name: 'Trophy Lager Beer',
    category: 'Liquids',
    shortNote: 'Crisp honourable Nigerian lager · Crate of 12 x 60cl',
    description:
      'Smooth, cold-filtered golden lager brewed for easy refreshment across large weddings, owambes, and weekend celebration coolers.',
    tastingNotes: ['Crisp malt', 'Light hops', 'Clean finish'],
    unitLabel: 'Crate (12 x 60cl Bottles)',
    servingsEstimate: '12 bottles',
    priceNgn: 18500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 26,
    accentTone: 'green',
    image: '/assets/bar/trophy-lager-beer.jpg',
  },
  {
    id: 'smoov-chapman-bottle',
    slug: 'smoov-chapman-bottle',
    name: 'Smoov Chapman Sparkling Drink',
    category: 'Cocktails',
    shortNote: 'Ready-to-serve Nigerian chapman · Pack of 12 x 35cl',
    description:
      'Ice-cold bottled sparkling chapman blended with fruity citrus, bitters, and aromatic spice for effortless zero-proof event service.',
    tastingNotes: ['Fruity citrus', 'Bitters', 'Sparkling lift'],
    unitLabel: 'Pack (12 x 35cl Bottles)',
    servingsEstimate: '12 bottles',
    priceNgn: 11500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 27,
    accentTone: 'purple',
    image: '/assets/bar/smoov-chapman-bottle.jpg',
  },
  {
    id: 'maltina-classic-can',
    slug: 'maltina-classic-can',
    name: 'Maltina Classic Malt Drink',
    category: 'Mixers',
    shortNote: 'Nourishing non-alcoholic malt · Pack of 24 x 33cl Cans',
    description:
      'Rich, chilled vitamin-enriched malt beverage popular across family reception tables and alcohol-free hospitality coolers.',
    tastingNotes: ['Roasted malt', 'Caramel cream', 'Smooth finish'],
    unitLabel: 'Pack (24 x 33cl Cans)',
    servingsEstimate: '24 cans',
    priceNgn: 19500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 28,
    accentTone: 'yellow',
    image: '/assets/bar/maltina-classic-can.jpg',
  },
  {
    id: 'coca-cola-pet',
    slug: 'coca-cola-pet',
    name: 'Coca-Cola Classic (Chilled Pack)',
    category: 'Mixers',
    shortNote: 'Essential whiskey & rum mixer · Pack of 12 x 50cl PET',
    description:
      'Chilled classic Coca-Cola bottles stocked bar-ready for Cuba Libres, Jack & Coke pours, and non-alcoholic table refreshment.',
    tastingNotes: ['Crisp caramel', 'Bright cola', 'Sparkling lift'],
    unitLabel: 'Pack (12 x 50cl PET)',
    servingsEstimate: '12 bottles',
    priceNgn: 9500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 29,
    accentTone: 'purple',
    image: '/assets/bar/coca-cola-pet.jpg',
  },
  {
    id: 'fanta-orange-pet',
    slug: 'fanta-orange-pet',
    name: 'Fanta Orange (Chilled Pack)',
    category: 'Mixers',
    shortNote: 'Bright orange mixer & party staple · Pack of 12 x 500ml PET',
    description:
      'Chilled sparkling orange soda essential for Chapman builds, fruit punch stations, and daytime family celebrations.',
    tastingNotes: ['Sweet orange', 'Vibrant zest', 'Crisp fizz'],
    unitLabel: 'Pack (12 x 500ml PET)',
    servingsEstimate: '12 bottles',
    priceNgn: 9500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 30,
    accentTone: 'yellow',
    image: '/assets/bar/fanta-orange-pet.jpg',
  },
  {
    id: 'sprite-lemon-lime-pet',
    slug: 'sprite-lemon-lime-pet',
    name: 'Sprite Lemon-Lime (Chilled Pack)',
    category: 'Mixers',
    shortNote: 'Crisp lemon-lime highball mixer · Pack of 12 x 500ml PET',
    description:
      'Clean lemon-lime sparkling mixer ideal for Chapman punches, vodka-citrus highballs, and crisp non-alcoholic pours.',
    tastingNotes: ['Zesty lemon', 'Lime crispness', 'Clean fizz'],
    unitLabel: 'Pack (12 x 500ml PET)',
    servingsEstimate: '12 bottles',
    priceNgn: 9500, // PLACEHOLDER PRICE
    featured: false,
    available: true,
    sortOrder: 31,
    accentTone: 'green',
    image: '/assets/bar/sprite-lemon-lime-pet.jpg',
  },
];

export type MenuCategory = 'Cocktails' | 'Juices' | 'Mixers' | 'Liquids';

export interface MenuItem {
  id: string;
  slug: string;
  name: string;
  category: MenuCategory;
  shortNote: string;
  description: string;
  tastingNotes: string[];
  unitLabel: string;
  servingsEstimate: string;
  priceNgn: number;
  featured: boolean;
  available: boolean;
  sortOrder: number;
  accentTone: 'purple' | 'green' | 'yellow';
  image?: string;
}

export interface EventPackage {
  id: string;
  slug: string;
  name: 'Essentials' | 'Signature' | 'Premium' | 'Custom';
  tagline: string;
  guestRange: string;
  serviceWindow: string;
  priceBasis: string;
  startingPriceNgn: number | null;
  featured: boolean;
  inclusions: string[];
  bestFor: string;
  comparisonSpecs: {
    bartenders: string;
    cocktailSelection: string;
    juiceStation: string;
    glasswareAndIce: string;
    setupAndBreakdown: string;
  };
  sortOrder: number;
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
}

export type EventCategory =
  | 'Weddings'
  | 'Birthdays'
  | 'Corporate'
  | 'Launches'
  | 'Private Parties';

export interface GalleryEventItem {
  id: string;
  slug: string;
  title: string;
  eventType: EventCategory;
  location: string;
  guestCountLabel: string;
  summary: string;
  poursServed: string[];
  outcomeMetric: string;
  accentTone: 'purple' | 'green' | 'yellow';
  image?: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  eventType: string;
  location: string;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  category: 'Pricing' | 'Logistics' | 'Menu & Safety' | 'Bookings';
  question: string;
  answer: string;
  sortOrder: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  bio: string;
}

export interface ScorecardMetric {
  id: string;
  index: string;
  title: 'Taste' | 'Presentation' | 'Speed' | 'Care';
  scoreLabel: string;
  summary: string;
  standard: string;
}

export interface PageCopy {
  homeHeroEyebrow: string;
  homeHeroHeadline: string;
  homeHeroSubheadline: string;
  homeScorecardEyebrow: string;
  homeScorecardHeadline: string;
  homeSignatureEyebrow: string;
  homeSignatureHeadline: string;
  homeTestimonialsEyebrow: string;
  homeTestimonialsHeadline: string;
  homeClosingEyebrow: string;
  homeClosingHeadline: string;
  homeClosingBody: string;
}

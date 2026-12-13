import type {FaqItem} from './types';

// PLACEHOLDER: Confirm exact deposit %, cancellation cutoff hours, and outer-Lagos
// delivery fees with your operations policy before launch.
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'pricing-basis',
    category: 'Pricing',
    question: 'How is event drink pricing calculated?',
    answer:
      'Package pricing scales on three clear inputs: your confirmed guest count, the number of signature cocktails and cold-pressed juices selected, and service hours (drop-off batch supply vs. full mobile bar with mixologists and glassware). Every quote breaks down pours per guest so you never over-order.',
    sortOrder: 1,
  },
  {
    id: 'lead-times',
    category: 'Bookings',
    question: 'How far in advance should we book or place a drink order?',
    answer:
      'For bulk 5L kegs, fresh juices, and mixers, we recommend ordering at least 48 hours ahead so juices are cold-pressed the morning of your event. For full-service weddings, launches, and parties above 100 guests, booking 2 to 4 weeks ahead secures your date and optional tasting.',
    sortOrder: 2,
  },
  {
    id: 'delivery-areas',
    category: 'Logistics',
    question: 'Which areas in Lagos and Nigeria do you deliver to?',
    answer:
      'Our primary dispatch covers Victoria Island, Ikoyi, Lekki Phase 1, Chevron/Ajah, Ikeja GRA, Surulere, Yaba, and Mainland event centres. Events outside Lagos (such as Ibadan, Abeokuta, or Abuja destination celebrations) are supported on Custom package arrangements.',
    sortOrder: 3,
  },
  {
    id: 'drink-safety',
    category: 'Menu & Safety',
    question: 'How do you handle hygiene, ice quality, and zero-proof options?',
    answer:
      'All juices and syrups are prepared in sanitised food-grade kitchens using purified water and fresh whole produce with zero artificial sweeteners. We supply purified block and cube ice separately from storage ice, and clearly label alcoholic vs. zero-proof taps at every bar.',
    sortOrder: 4,
  },
  {
    id: 'own-spirits',
    category: 'Menu & Safety',
    question: 'Can we supply our own spirits while Ten10 handles mixers and bartending?',
    answer:
      'Yes. You can order our Mixers & Bar Liquids packs directly from the Menu or book a Custom dry-hire bar setup. We send a clean spirit shopping checklist sized to your guest count so nothing goes to waste.',
    sortOrder: 5,
  },
  {
    id: 'cancellations',
    category: 'Bookings',
    question: 'What is your rescheduling and cancellation policy?',
    answer:
      'Dates can be rescheduled once at no extra charge when notice is given at least 7 days prior (subject to calendar availability). For cancellations within 72 hours of service after fresh produce and custom batching have started, prep costs are deducted from refundable deposits. (Placeholder policy — confirm final terms.)',
    sortOrder: 6,
  },
];

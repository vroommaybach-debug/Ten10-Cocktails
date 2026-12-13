import type {ScorecardMetric, TeamMember} from './types';

export const SCORECARD_METRICS: ScorecardMetric[] = [
  {
    id: 'taste',
    index: '01',
    title: 'Taste',
    scoreLabel: '10 / 10',
    summary:
      'Fresh-pressed Nigerian fruits, small-batch house syrups, and disciplined dilution ratios — never cloying or watered down.',
    standard: 'Every batch tasted and balanced before dispatch',
  },
  {
    id: 'presentation',
    index: '02',
    title: 'Presentation',
    scoreLabel: '10 / 10',
    summary:
      'Clean modular bar counters, crystal-clear purified ice, crisp glassware, and aromatic dehydrated garnishes.',
    standard: 'Bar stations styled to fit your venue aesthetic',
  },
  {
    id: 'speed',
    index: '03',
    title: 'Speed',
    scoreLabel: '10 / 10',
    summary:
      'Precision pre-batching paired with live shake-and-garnish finishing so hundreds of guests stay refreshed without queues.',
    standard: 'Dual-pour workflow engineered for high-volume Lagos events',
  },
  {
    id: 'care',
    index: '04',
    title: 'Care',
    scoreLabel: '10 / 10',
    summary:
      'One responsive WhatsApp thread from first headcount estimate through early venue rig, attentive service, and spotless strike.',
    standard: 'Direct Lagos hospitality team on standby until pack-down',
  },
];

// PLACEHOLDER: Replace team roles with actual staff names, portraits, and bios when ready.
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'lead-mixologist',
    name: 'Head of Beverage & Recipes (Placeholder)',
    role: 'Lead Mixologist',
    focus: 'Recipe R&D, house syrups & pre-event tastings',
    bio: 'Leads flavour development across signature cocktails, hibiscus reductions, and zero-proof pairings tuned for Lagos events.',
  },
  {
    id: 'bar-operations',
    name: 'Bar Operations Lead (Placeholder)',
    role: 'Event Logistics & Setup',
    focus: 'Chilled cold-chain dispatch, ice & venue rigging',
    bio: 'Coordinates early arrivals, venue access, modular bar builds, and spotless pack-down across Island and Mainland venues.',
  },
  {
    id: 'client-concierge',
    name: 'Client Concierge Lead (Placeholder)',
    role: 'Quotes & WhatsApp Desk',
    focus: 'Guest-count sizing, custom quotes & booking timelines',
    bio: 'Helps hosts, planners, and corporate teams size drinks accurately and lock in event dates in minutes via WhatsApp.',
  },
];

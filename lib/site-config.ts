export function normalizeSiteUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return 'https://ten10cocktails.co.ng';
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return withScheme.replace(/\/+$/, '');
}

export const SITE_CONFIG = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'Ten10 Cocktails',
  promise: 'A perfect 10 at every event.',
  footerTagline: 'Imagined By Junestudios',
  waNumber: (process.env.NEXT_PUBLIC_WA_NUMBER || '2348038408776').replace(
    /\D/g,
    ''
  ),
  displayPhone: '+234 8038408776',
  city: 'Lagos, Nigeria',
  hours: 'Mon – Sun · 9:00 AM – 10:00 PM WAT',
  siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
} as const;

export const NAV_LINKS = [
  {href: '/menu', label: 'Menu'},
  {href: '/packages', label: 'Packages'},
  {href: '/services', label: 'Services'},
  {href: '/events', label: 'Events'},
  {href: '/contact', label: 'Contact'},
] as const;

export const MOBILE_ONLY_LINKS = [
  {href: '/about', label: 'About'},
  {href: '/quote', label: 'Get a Quote'},
  {href: '/book', label: 'Book Event'},
  {href: '/faq', label: 'FAQ'},
] as const;

export const FOOTER_LINKS = [
  {href: '/menu', label: 'Menu'},
  {href: '/packages', label: 'Packages'},
  {href: '/services', label: 'Services'},
  {href: '/events', label: 'Events'},
  {href: '/about', label: 'About'},
  {href: '/faq', label: 'FAQ'},
  {href: '/quote', label: 'Request Quote'},
  {href: '/book', label: 'Book Event'},
  {href: '/order', label: 'Your Order'},
  {href: '/contact', label: 'Contact'},
] as const;

export function buildDirectWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${SITE_CONFIG.waNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

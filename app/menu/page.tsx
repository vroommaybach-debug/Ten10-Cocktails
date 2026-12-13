import type {Metadata} from 'next';
import {MenuBrowser} from '@/components/menu/MenuBrowser';
import {JsonLd} from '@/components/seo/JsonLd';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {MENU_ITEMS} from '@/lib/menu';
import {SITE_CONFIG} from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Drinks, Juices & Mixers Menu',
  description:
    'Order pre-batched cocktails, cold-pressed Nigerian juices, house mixers, and purified bar ice in Lagos. Instant WhatsApp order handoff.',
  openGraph: {
    title: 'Drinks, Juices & Mixers Menu | Ten10 Cocktails',
    description:
      'Filter cocktails, cold-pressed juices, mixers, and liquids for events and parties across Lagos.',
    type: 'website',
  },
};

interface MenuPageProps {
  searchParams: Promise<{category?: string}>;
}

export default async function MenuPage({searchParams}: MenuPageProps) {
  const {category} = await searchParams;

  const menuItemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_CONFIG.name} Menu`,
    itemListElement: MENU_ITEMS.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Product',
        name: item.name,
        description: item.description,
        category: item.category,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'NGN',
          price: item.priceNgn,
          availability: item.available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  return (
    <>
      <JsonLd data={menuItemListLd} />

      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="green">Chilled &amp; Ready to Pour</Eyebrow>
          <h1 className="type-hero text-cream">
            Cocktails, fresh juices, mixers &amp; bar liquids.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Filter by category, build your event drinks order, and send a
            structured summary straight to our Lagos bar desk on WhatsApp.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <MenuBrowser items={MENU_ITEMS} initialCategory={category} />
      </Section>
    </>
  );
}

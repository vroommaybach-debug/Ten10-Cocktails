import type {Metadata} from 'next';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {GalleryGrid} from '@/components/ui/GalleryGrid';
import {Section} from '@/components/ui/Section';
import {GALLERY_EVENTS} from '@/lib/events';

export const metadata: Metadata = {
  title: 'Events Gallery & Case Studies',
  description:
    'Explore weddings, birthdays, corporate summits, product launches, and private celebrations served by Ten10 Cocktails across Lagos.',
  openGraph: {
    title: 'Events Gallery & Case Studies | Ten10 Cocktails',
    description:
      'Filter event bar setups and case studies across Victoria Island, Ikoyi, Lekki, and Ikeja.',
    type: 'website',
  },
};

export default function EventsPage() {
  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="yellow">Poured Across Lagos</Eyebrow>
          <h1 className="type-hero text-cream">
            Events &amp; bar setups in the wild.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Browse sample event productions by occasion to see how we size
            pours, bar islands, and chilled juice stations for Lagos venues.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <GalleryGrid events={GALLERY_EVENTS} />
      </Section>
    </>
  );
}

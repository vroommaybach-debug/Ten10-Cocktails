import type {Metadata} from 'next';
import {RequestForm} from '@/components/commerce/RequestForm';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Book an Event Bar',
  description:
    'Reserve Ten10 Cocktails bartenders, mobile bar islands, cold-pressed juice stations, and bar liquids for your Lagos celebration on WhatsApp.',
  openGraph: {
    title: 'Book an Event Bar | Ten10 Cocktails',
    description:
      'Lock in your event date, venue, and package tier directly with the Ten10 Cocktails Lagos bar desk.',
    type: 'website',
  },
};

interface BookPageProps {
  searchParams: Promise<{package?: string; service?: string}>;
}

export default async function BookPage({searchParams}: BookPageProps) {
  const {package: initialPackage, service: initialService} = await searchParams;

  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="yellow">Reserve Your Event Date</Eyebrow>
          <h1 className="type-hero text-cream">Book your mobile event bar.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Lock in mixologists, bar counters, cold-pressed juice taps, and
            curated pours with zero back-and-forth on WhatsApp.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <RequestForm
          mode="book"
          initialPackage={initialPackage}
          initialService={initialService}
        />
      </Section>
    </>
  );
}

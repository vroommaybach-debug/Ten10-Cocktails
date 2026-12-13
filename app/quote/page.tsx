import type {Metadata} from 'next';
import {RequestForm} from '@/components/commerce/RequestForm';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Request an Event Quote',
  description:
    'Tell Ten10 Cocktails your guest count, venue, and drink preferences to receive a tailored per-guest event bar quote via WhatsApp.',
  openGraph: {
    title: 'Request an Event Quote | Ten10 Cocktails',
    description:
      'Structured Lagos event drink and mobile bar quotes routed directly to WhatsApp.',
    type: 'website',
  },
};

interface QuotePageProps {
  searchParams: Promise<{package?: string; service?: string}>;
}

export default async function QuotePage({searchParams}: QuotePageProps) {
  const {package: initialPackage, service: initialService} = await searchParams;

  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="green">Custom Event Estimate</Eyebrow>
          <h1 className="type-hero text-cream">Request a tailored quote.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Share your headcount, venue, and cocktail or juice ratio. We send a
            clean itemized estimate ready for WhatsApp confirmation.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <RequestForm
          mode="quote"
          initialPackage={initialPackage}
          initialService={initialService}
        />
      </Section>
    </>
  );
}

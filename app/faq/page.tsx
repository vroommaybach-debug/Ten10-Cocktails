import type {Metadata} from 'next';
import {MessageCircle} from 'lucide-react';
import {JsonLd} from '@/components/seo/JsonLd';
import {Accordion} from '@/components/ui/Accordion';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {FAQ_ITEMS} from '@/lib/faq';
import {buildDirectWhatsAppUrl} from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on Ten10 Cocktails pricing basis, lead times, Lagos delivery zones, drink safety, supplying your own spirits, and rescheduling.',
  openGraph: {
    title: 'FAQ | Ten10 Cocktails',
    description:
      'Everything hosts and planners ask before ordering drinks or booking a mobile bar in Lagos.',
    type: 'website',
  },
};

export default function FaqPage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqLd} />

      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="yellow">Clear Answers Before You Book</Eyebrow>
          <h1 className="type-hero text-cream">Frequently asked questions.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            How we calculate quantities, keep juices and ice food-safe, and
            deliver across Lagos on schedule.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Accordion items={FAQ_ITEMS} />
          </div>

          <div className="lg:col-span-4">
            <Card tone="purple" className="sticky top-24">
              <Eyebrow tone="green">Still planning?</Eyebrow>
              <h2 className="type-subhead text-cream">
                Ask our bar desk directly.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Share your guest count, venue location, and preferred drinks on
                WhatsApp for a tailored recommendation.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <Button
                  href={buildDirectWhatsAppUrl(
                    'Hello Ten10 Cocktails! I have a quick question about an upcoming event.'
                  )}
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </Button>
                <Button href="/quote" variant="ghost" size="md" className="w-full">
                  Request a Custom Quote
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </Section>
    </>
  );
}

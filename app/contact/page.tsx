import type {Metadata} from 'next';
import {Clock, MapPin, MessageCircle, Phone} from 'lucide-react';
import {LagosCoverageMap} from '@/components/contact/LagosCoverageMap';
import {JsonLd} from '@/components/seo/JsonLd';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {SITE_CONFIG, buildDirectWhatsAppUrl} from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Contact & Service Hours',
  description:
    'Reach the Ten10 Cocktails Lagos bar desk on WhatsApp (+234 803 840 8776), check service hours, and inspect Island & Mainland dispatch coverage.',
  openGraph: {
    title: 'Contact | Ten10 Cocktails',
    description:
      'Direct WhatsApp ordering, quotes, and Lagos delivery coverage.',
    type: 'website',
  },
};

export default function ContactPage() {
  const localBusinessLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_CONFIG.name,
    telephone: SITE_CONFIG.displayPhone,
    areaServed: 'Lagos, Nigeria',
    openingHours: 'Mo-Su 09:00-22:00',
    url: `${SITE_CONFIG.siteUrl}/contact`,
  };

  return (
    <>
      <JsonLd data={localBusinessLd} />

      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="green">Direct Lagos Bar Desk</Eyebrow>
          <h1 className="type-hero text-cream">
            Talk directly with our event team.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            No call-centre queues or slow email threads. Message us on WhatsApp
            for immediate date checks, batch orders, or site-survey logistics.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          <Card tone="purple" className="flex flex-col justify-between">
            <div>
              <MessageCircle
                className="h-6 w-6 text-yellow"
                aria-hidden="true"
              />
              <h2 className="type-subhead mt-4 text-cream">WhatsApp Desk</h2>
              <p className="mt-2 text-sm text-muted">
                Fastest way to lock in event bars, custom quotes, and keg
                deliveries.
              </p>
              <p className="mt-4 font-display text-lg font-bold tabular-nums text-yellow">
                {SITE_CONFIG.displayPhone}
              </p>
            </div>
            <div className="mt-6">
              <Button
                href={buildDirectWhatsAppUrl(
                  'Hello Ten10 Cocktails! I would like to speak with your Lagos bar desk.'
                )}
                variant="primary"
                size="md"
                className="w-full"
              >
                Open WhatsApp Chat
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div>
              <Clock className="h-6 w-6 text-green" aria-hidden="true" />
              <h2 className="type-subhead mt-4 text-cream">Operating Hours</h2>
              <p className="mt-2 text-sm text-muted">
                Order inquiries and booking consultations run daily, with event
                bar shifts operating through late evening.
              </p>
              <p className="mt-4 text-sm font-semibold text-cream">
                {SITE_CONFIG.hours}
              </p>
            </div>
            <div className="mt-6">
              <Button href="/book" variant="ghost" size="md" className="w-full">
                Check an Event Date
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div>
              <MapPin className="h-6 w-6 text-green" aria-hidden="true" />
              <h2 className="type-subhead mt-4 text-cream">Service Base</h2>
              <p className="mt-2 text-sm text-muted">
                Cold-chain dispatch across Lagos Island, Ikoyi, Lekki, Ikeja,
                and Mainland, plus destination arrangements across Nigeria.
              </p>
              <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-cream">
                <Phone className="h-4 w-4 text-yellow" aria-hidden="true" />
                <span>{SITE_CONFIG.city}</span>
              </p>
            </div>
            <div className="mt-6">
              <Button href="/quote" variant="ghost" size="md" className="w-full">
                Request Event Quote
              </Button>
            </div>
          </Card>
        </div>

        <div className="mt-8">
          <LagosCoverageMap />
        </div>
      </Section>
    </>
  );
}

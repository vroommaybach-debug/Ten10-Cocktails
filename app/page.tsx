import type {Metadata} from 'next';
import {ArrowRight, MessageCircle} from 'lucide-react';
import {BarTickerGallery} from '@/components/home/BarTickerGallery';
import {HeroHome} from '@/components/home/HeroHome';
import {JsonLd} from '@/components/seo/JsonLd';
import {LiquidWave} from '@/components/motion/LiquidWave';
import {Reveal} from '@/components/motion/Reveal';
import {Condensation} from '@/components/motion/Condensation';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {DrinkVisual} from '@/components/ui/DrinkVisual';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {Testimonial} from '@/components/ui/Testimonial';
import {SCORECARD_METRICS} from '@/lib/about';
import {formatNGN} from '@/lib/format';
import {MENU_ITEMS, getBarTickerItems} from '@/lib/menu';
import {PAGE_COPY} from '@/lib/pages';
import {SITE_CONFIG, buildDirectWhatsAppUrl} from '@/lib/site-config';
import {TESTIMONIALS} from '@/lib/testimonials';

export const metadata: Metadata = {
  title: 'Ten10 Cocktails — A Perfect 10 at Every Event',
  description:
    'Craft cocktails, cold-pressed juices, mixers, and mobile bar hospitality for weddings, birthdays, corporate events, and private celebrations in Lagos.',
  openGraph: {
    title: 'Ten10 Cocktails — A Perfect 10 at Every Event',
    description:
      'Cocktails, fresh juices, mixers, and mobile bar service across Lagos and Nigeria.',
    type: 'website',
  },
};

export default function HomePage() {
  const signaturePours = MENU_ITEMS.filter((item) => item.featured).slice(0, 4);
  const barTickerItems = getBarTickerItems(MENU_ITEMS);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_CONFIG.name,
    description:
      'Cocktails, fresh juices, mixers, and mobile event bar service across Lagos, Nigeria.',
    url: SITE_CONFIG.siteUrl,
    telephone: SITE_CONFIG.displayPhone,
    areaServed: 'Lagos, Nigeria',
    priceRange: '₦₦',
  };

  return (
    <>
      <JsonLd data={organizationLd} />

      <HeroHome
        eyebrow={PAGE_COPY.homeHeroEyebrow}
        headline={PAGE_COPY.homeHeroHeadline}
        subheadline={PAGE_COPY.homeHeroSubheadline}
      />

      <LiquidWave color="rgba(42, 15, 71, 0.72)" />

      <Section className="bg-purple-soft/35">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <Eyebrow tone="yellow">{PAGE_COPY.homeScorecardEyebrow}</Eyebrow>
            <h2 className="type-display text-cream">
              {PAGE_COPY.homeScorecardHeadline}
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SCORECARD_METRICS.map((metric, idx) => (
            <Reveal key={metric.id} delay={idx * 0.06}>
              <Card
                tone={idx % 2 === 0 ? 'default' : 'purple'}
                className="flex h-full flex-col justify-between"
              >
                <Condensation />
                <div className="relative z-10">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-xl italic text-green">
                      {metric.index}.
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-yellow">
                      {metric.scoreLabel}
                    </span>
                  </div>
                  <h3 className="type-subhead mt-3 text-cream">
                    {metric.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {metric.summary}
                  </p>
                </div>
                <p className="relative z-10 mt-5 border-t border-cream/10 pt-3 text-xs font-medium text-cream/80">
                  {metric.standard}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section grain>
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <Eyebrow tone="green">{PAGE_COPY.homeSignatureEyebrow}</Eyebrow>
              <h2 className="type-display text-cream">
                {PAGE_COPY.homeSignatureHeadline}
              </h2>
            </div>
            <Button href="/menu" variant="ghost" size="md">
              <span>View Full Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {signaturePours.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <Card className="flex h-full flex-col justify-between p-5">
                <div>
                  <DrinkVisual
                    title={item.name}
                    category={item.category}
                    accentTone={item.accentTone}
                    image={item.image}
                    condensation
                    className="mb-4"
                  />
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="text-green">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.unitLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-cream">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {item.shortNote}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-cream/10 pt-4">
                  <span className="font-display text-base font-extrabold tabular-nums text-yellow">
                    {formatNGN(item.priceNgn)}
                  </span>
                  <Button href="/menu" variant="ghost" size="sm">
                    <span>Order</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <BarTickerGallery items={barTickerItems} />

      <Section className="bg-purple-soft/30">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <Eyebrow tone="yellow">{PAGE_COPY.homeTestimonialsEyebrow}</Eyebrow>
            <h2 className="type-display text-cream">
              {PAGE_COPY.homeTestimonialsHeadline}
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <Testimonial item={item} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section ambientGlow grain>
        <Reveal>
          <Card tone="purple" className="text-center sm:p-12">
            <Condensation />
            <div className="relative z-10 mx-auto max-w-2xl">
              <Eyebrow tone="yellow">{PAGE_COPY.homeClosingEyebrow}</Eyebrow>
              <h2 className="type-display text-cream">
                {PAGE_COPY.homeClosingHeadline}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {PAGE_COPY.homeClosingBody}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <Button
                  href={buildDirectWhatsAppUrl(
                    'Hello Ten10 Cocktails! I would like to book drinks or a mobile bar for my event.'
                  )}
                  variant="primary"
                  size="lg"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </Button>
                <Button href="/quote" variant="ghost" size="lg">
                  <span>Request a Quote</span>
                </Button>
                <Button href="/packages" variant="ghost" size="lg">
                  <span>Compare Packages</span>
                </Button>
              </div>
            </div>
          </Card>
        </Reveal>
      </Section>
    </>
  );
}

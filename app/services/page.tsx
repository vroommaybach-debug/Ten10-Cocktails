import type {Metadata} from 'next';
import {ArrowRight, Check} from 'lucide-react';
import {Reveal} from '@/components/motion/Reveal';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {SERVICE_OFFERINGS} from '@/lib/services';

export const metadata: Metadata = {
  title: 'Bar Service, Juice Stations & Delivery',
  description:
    'Mobile cocktail bars, cold-pressed juice stations, bulk mixers & bar liquids supply, and insulated Lagos delivery and setup.',
  openGraph: {
    title: 'Services | Ten10 Cocktails',
    description:
      'End-to-end event drink logistics from cold-pressed prep to venue bar breakdown in Lagos.',
    type: 'website',
  },
};

export default function ServicesPage() {
  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="green">Hospitality &amp; Supply</Eyebrow>
          <h1 className="type-hero text-cream">
            From single keg drops to dual-island event bars.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Whether you need uniformed mixologists running a wedding reception
            or chilled mixers delivered for an intimate dinner, every service
            line is built for speed and consistency.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <div className="grid gap-8 md:grid-cols-2">
          {SERVICE_OFFERINGS.map((service, idx) => (
            <Reveal key={service.id} delay={idx * 0.06}>
              <Card
                tone={idx === 0 || idx === 3 ? 'purple' : 'default'}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <span className="font-serif text-2xl italic text-green">
                    {service.index}.
                  </span>
                  <h2 className="type-subhead mt-2 text-cream">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-yellow">
                    {service.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                    {service.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-cream/10 pt-5 text-sm text-cream/90">
                    {service.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-green"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Button href={service.ctaHref} variant="primary" size="md">
                    <span>{service.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}

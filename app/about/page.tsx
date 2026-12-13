import type {Metadata} from 'next';
import Image from 'next/image';
import {ArrowRight} from 'lucide-react';
import {JsonLd} from '@/components/seo/JsonLd';
import {Reveal} from '@/components/motion/Reveal';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {SCORECARD_METRICS, TEAM_MEMBERS} from '@/lib/about';
import {SITE_CONFIG} from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'About Ten10 Cocktails',
  description:
    'Learn how Ten10 Cocktails replaces slow, fragmented event drink booking in Lagos with a crisp 10/10 standard across Taste, Presentation, Speed, and Care.',
  openGraph: {
    title: 'About Ten10 Cocktails',
    description:
      'A perfect 10 at every event. Our Lagos story, 10/10 scorecard, and beverage hospitality team.',
    type: 'website',
  },
};

export default function AboutPage() {
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.promise,
    telephone: SITE_CONFIG.displayPhone,
  };

  return (
    <>
      <JsonLd data={orgLd} />

      <Section grain ambientGlow compact>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Eyebrow tone="green">Our Brand Story</Eyebrow>
            <h1 className="type-hero text-cream">
              Built to end chaotic event drink planning.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Ordering drinks or booking a mobile bar in Lagos used to mean
              scattered spreadsheets, guesswork quantities, and inconsistent
              ice or mixer runs. Ten10 Cocktails replaces that friction with
              curated menus, cold-pressed freshness, transparent NGN pricing,
              and instant WhatsApp coordination.
            </p>
          </div>
          <div className="flex justify-center lg:col-span-4">
            <Image
              src="/brand/logo.png"
              alt="Ten10 Cocktails crest"
              width={220}
              height={220}
              className="h-44 w-44 object-contain sm:h-52 sm:w-52"
            />
          </div>
        </div>
      </Section>

      <Section className="bg-purple-soft/30">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <Eyebrow tone="yellow">The Ten10 Scorecard</Eyebrow>
            <h2 className="type-display text-cream">
              How every bar shift is measured.
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2">
          {SCORECARD_METRICS.map((metric, idx) => (
            <Reveal key={metric.id} delay={idx * 0.06}>
              <Card tone={idx % 2 === 0 ? 'default' : 'purple'} className="h-full">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-serif text-xl italic text-green">
                    {metric.index}.
                  </span>
                  <span className="text-sm font-bold tabular-nums text-yellow">
                    {metric.scoreLabel}
                  </span>
                </div>
                <h3 className="type-subhead mt-2 text-cream">{metric.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {metric.summary}
                </p>
                <p className="mt-5 border-t border-cream/10 pt-3 text-xs font-medium text-cream/85">
                  {metric.standard}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <Eyebrow tone="green">Hospitality Crew</Eyebrow>
            <h2 className="type-display text-cream">
              Specialists behind every pour.
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {TEAM_MEMBERS.map((member, idx) => (
            <Reveal key={member.id} delay={idx * 0.06}>
              <Card className="flex h-full flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-green">
                    {member.role}
                  </p>
                  <h3 className="type-subhead mt-2 text-cream">
                    {member.name}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-yellow">
                    {member.focus}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {member.bio}
                  </p>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Button href="/packages" variant="primary" size="lg">
            <span>View Event Packages</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href="/contact" variant="ghost" size="lg">
            <span>Contact Lagos Desk</span>
          </Button>
        </div>
      </Section>
    </>
  );
}

import type {Metadata} from 'next';
import {MessageCircle} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {PackageCard} from '@/components/ui/PackageCard';
import {Section} from '@/components/ui/Section';
import {Reveal} from '@/components/motion/Reveal';
import {EVENT_PACKAGES} from '@/lib/packages';
import {buildDirectWhatsAppUrl} from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Event Bar Packages',
  description:
    'Compare Essentials, Signature, Premium, and Custom event bar packages for weddings, birthdays, and corporate events in Lagos.',
  openGraph: {
    title: 'Event Bar Packages | Ten10 Cocktails',
    description:
      'Transparent bar packages scaled by guest count, pours, and service hours across Lagos.',
    type: 'website',
  },
};

const COMPARISON_ROWS = [
  {key: 'bartenders', label: 'Bar Staffing'},
  {key: 'cocktailSelection', label: 'Cocktail Lineup'},
  {key: 'juiceStation', label: 'Juice Station'},
  {key: 'glasswareAndIce', label: 'Glassware & Ice'},
  {key: 'setupAndBreakdown', label: 'Setup & Strike'},
] as const;

export default function PackagesPage() {
  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="yellow">Event Hospitality Tiers</Eyebrow>
          <h1 className="type-hero text-cream">
            Packages built for how Lagos celebrates.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Choose Essentials for effortless chilled drop-offs, Signature or
            Premium for full live bar theatre, or Custom for bespoke headcounts
            and multi-day celebrations.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {EVENT_PACKAGES.map((pkg, idx) => (
            <Reveal key={pkg.id} delay={idx * 0.06}>
              <PackageCard pkg={pkg} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="bg-purple-soft/25">
        <Reveal>
          <div className="mb-8 max-w-2xl">
            <Eyebrow tone="green">Side-by-Side Specs</Eyebrow>
            <h2 className="type-display text-cream">Compare every inclusion.</h2>
          </div>
        </Reveal>

        <div className="hidden overflow-hidden rounded-2xl border border-cream/12 bg-ink/80 md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-cream/12 bg-purple-soft/60">
                <th scope="col" className="px-6 py-4 font-display font-bold text-muted">
                  Inclusion
                </th>
                {EVENT_PACKAGES.map((pkg) => (
                  <th
                    key={pkg.id}
                    scope="col"
                    className="px-6 py-4 font-display font-bold text-cream"
                  >
                    {pkg.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/10">
              <tr className="hover:bg-purple-soft/20">
                <th scope="row" className="px-6 py-4 font-medium text-muted">
                  Guest Range
                </th>
                {EVENT_PACKAGES.map((pkg) => (
                  <td
                    key={pkg.id}
                    className="px-6 py-4 font-semibold tabular-nums text-cream"
                  >
                    {pkg.guestRange}
                  </td>
                ))}
              </tr>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-purple-soft/20">
                  <th scope="row" className="px-6 py-4 font-medium text-muted">
                    {row.label}
                  </th>
                  {EVENT_PACKAGES.map((pkg) => (
                    <td key={pkg.id} className="px-6 py-4 text-cream/90">
                      {pkg.comparisonSpecs[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 md:hidden">
          {EVENT_PACKAGES.map((pkg) => (
            <Card key={pkg.id} className="p-5">
              <h3 className="font-display text-lg font-bold text-yellow">
                {pkg.name} · {pkg.guestRange}
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.key}
                    className="flex justify-between gap-4 border-b border-cream/8 pb-2"
                  >
                    <dt className="text-muted">{row.label}</dt>
                    <dd className="text-right font-medium text-cream">
                      {pkg.comparisonSpecs[row.key]}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream/12 bg-purple-soft/45 p-6 sm:p-8">
          <div>
            <h3 className="type-subhead text-cream">
              Not sure which tier matches your guest list?
            </h3>
            <p className="mt-1.5 text-sm text-muted">
              Tell us your headcount and event date — we will size pours and
              bartenders accurately.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/quote" variant="primary" size="md">
              Request Custom Quote
            </Button>
            <Button
              href={buildDirectWhatsAppUrl(
                'Hello Ten10 Cocktails! Can you help me pick the right event package?'
              )}
              variant="ghost"
              size="md"
            >
              <MessageCircle className="h-4 w-4 text-green" aria-hidden="true" />
              <span>Ask on WhatsApp</span>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}

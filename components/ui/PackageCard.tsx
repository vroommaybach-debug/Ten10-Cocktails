import {Check} from 'lucide-react';
import type {EventPackage} from '@/lib/types';
import {formatNGN} from '@/lib/format';
import {Condensation} from '@/components/motion/Condensation';
import {Button} from './Button';
import {Card} from './Card';
import {cn} from '@/lib/utils';

interface PackageCardProps {
  pkg: EventPackage;
}

export function PackageCard({pkg}: PackageCardProps) {
  return (
    <Card
      tone={pkg.featured ? 'purple' : 'default'}
      className={cn(
        'flex h-full flex-col justify-between',
        pkg.featured && 'border-yellow/55'
      )}
    >
      {pkg.featured && <Condensation />}

      <div className="relative z-10">
        <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
          <span>{pkg.guestRange}</span>
          {pkg.featured && (
            <span className="font-semibold text-yellow">Most Booked</span>
          )}
        </div>

        <h3 className="type-subhead mt-2 text-cream">{pkg.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {pkg.tagline}
        </p>

        <div className="mt-5 border-y border-cream/10 py-4">
          <p className="text-xs text-muted">{pkg.priceBasis}</p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-yellow sm:text-3xl">
            {pkg.startingPriceNgn !== null
              ? formatNGN(pkg.startingPriceNgn)
              : 'Tailored Quote'}
          </p>
          <p className="mt-1 text-xs text-green">{pkg.serviceWindow}</p>
        </div>

        <ul className="mt-5 space-y-2.5 text-sm text-cream/90">
          {pkg.inclusions.map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-green"
                aria-hidden="true"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mt-8 flex flex-col gap-2.5 pt-2">
        <Button
          href={`/book?package=${pkg.slug}`}
          variant={pkg.featured ? 'primary' : 'secondary'}
          size="md"
          className="w-full"
        >
          Book {pkg.name}
        </Button>
        <Button
          href={`/quote?package=${pkg.slug}`}
          variant="ghost"
          size="md"
          className="w-full"
        >
          Request Custom Quote
        </Button>
      </div>
    </Card>
  );
}

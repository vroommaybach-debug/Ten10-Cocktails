'use client';

import {useState} from 'react';
import {ExternalLink, MapPin} from 'lucide-react';
import {LAGOS_SERVICE_ZONES} from '@/lib/contact';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {cn} from '@/lib/utils';

export function LagosCoverageMap() {
  const [selectedId, setSelectedId] = useState(LAGOS_SERVICE_ZONES[0].id);
  const activeZone =
    LAGOS_SERVICE_ZONES.find((z) => z.id === selectedId) ??
    LAGOS_SERVICE_ZONES[0];

  return (
    <Card className="overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="type-subhead text-cream">Lagos Dispatch &amp; Bar Coverage</h2>
          <p className="mt-1 text-sm text-muted">
            Select a district to inspect cold-chain dispatch timing across
            Island and Mainland corridors.
          </p>
        </div>
        <Button
          href="https://maps.google.com/?q=Victoria+Island,+Lagos,+Nigeria"
          variant="ghost"
          size="sm"
        >
          <span>Open Lagos in Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>

      <div className="relative mt-6 h-64 w-full overflow-hidden rounded-xl border border-cream/12 bg-gradient-to-br from-purple-soft/80 via-ink to-green-deep/40 sm:h-72">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[48%] h-12 -rotate-3 bg-purple/25 blur-md"
        />
        <div
          aria-hidden="true"
          className="absolute left-4 top-4 text-xs font-medium text-muted/70"
        >
          Mainland Corridor
        </div>
        <div
          aria-hidden="true"
          className="absolute bottom-4 right-4 text-xs font-medium text-green/80"
        >
          Lagos Island &amp; Lekki Peninsula
        </div>

        {LAGOS_SERVICE_ZONES.map((zone) => {
          const isSelected = zone.id === activeZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelectedId(zone.id)}
              aria-label={`Select ${zone.name} delivery zone`}
              aria-pressed={isSelected}
              style={{
                left: `${zone.xPercent}%`,
                top: `${zone.yPercent}%`,
              }}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-transform duration-150 cursor-pointer',
                isSelected
                  ? 'z-20 scale-105 border-yellow bg-yellow text-ink shadow-lg'
                  : 'z-10 border-cream/20 bg-ink/85 text-cream hover:border-yellow/60'
              )}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">
                {zone.name.split('&')[0].trim()}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 border-t border-cream/10 pt-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted">Selected Corridor</p>
          <p className="mt-1 font-display text-base font-bold text-cream">
            {activeZone.name}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">Estimated Dispatch</p>
          <p className="mt-1 text-sm font-semibold text-green">
            {activeZone.dispatchWindow}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">Logistics Note</p>
          <p className="mt-1 text-sm text-cream/90">{activeZone.notes}</p>
        </div>
      </div>
    </Card>
  );
}

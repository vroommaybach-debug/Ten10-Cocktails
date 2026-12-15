import Image from 'next/image';
import {
  Citrus,
  Droplets,
  GlassWater,
  PartyPopper,
  Wine,
} from 'lucide-react';
import {Condensation} from '@/components/motion/Condensation';
import {cn} from '@/lib/utils';

interface DrinkVisualProps {
  title: string;
  category: string;
  accentTone: 'purple' | 'green' | 'yellow';
  image?: string;
  condensation?: boolean;
  eager?: boolean;
  className?: string;
}

const backdropClasses: Record<DrinkVisualProps['accentTone'], string> = {
  purple: 'from-purple/60 via-purple-soft/90 to-ink',
  green: 'from-green/35 via-green-deep/80 to-ink',
  yellow: 'from-yellow/30 via-purple-soft/85 to-ink',
};

const iconRingClasses: Record<DrinkVisualProps['accentTone'], string> = {
  purple: 'border-purple/60 bg-purple/25 text-yellow',
  green: 'border-green/50 bg-green/15 text-green',
  yellow: 'border-yellow/50 bg-yellow/15 text-yellow',
};

function renderCategoryIcon(category: string) {
  switch (category) {
    case 'Juices':
      return <Citrus className="h-8 w-8" aria-hidden="true" />;
    case 'Mixers':
      return <GlassWater className="h-8 w-8" aria-hidden="true" />;
    case 'Liquids':
      return <Droplets className="h-8 w-8" aria-hidden="true" />;
    case 'Weddings':
    case 'Birthdays':
    case 'Corporate':
    case 'Launches':
    case 'Private Parties':
      return <PartyPopper className="h-8 w-8" aria-hidden="true" />;
    default:
      return <Wine className="h-8 w-8" aria-hidden="true" />;
  }
}

export function DrinkVisual({
  title,
  category,
  accentTone,
  image,
  condensation = false,
  eager = false,
  className,
}: DrinkVisualProps) {
  if (image) {
    return (
      <div
        className={cn(
          'relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-purple-soft/60',
          className
        )}
      >
        <Image
          src={image}
          alt={`${title} — ${category}`}
          fill
          loading={eager ? 'eager' : undefined}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          referrerPolicy="no-referrer"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-cream/10 bg-gradient-to-br p-5',
        backdropClasses[accentTone],
        className
      )}
    >
      {condensation && <Condensation />}
      <div
        className={cn(
          'relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border backdrop-blur-sm',
          iconRingClasses[accentTone]
        )}
      >
        {renderCategoryIcon(category)}
      </div>
      <span className="relative z-10 mt-3 text-center text-xs font-medium text-cream/80">
        {category}
      </span>
    </div>
  );
}

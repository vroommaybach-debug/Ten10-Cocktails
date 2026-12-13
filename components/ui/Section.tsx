import {type ReactNode} from 'react';
import {cn} from '@/lib/utils';

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  grain?: boolean;
  ambientGlow?: boolean;
  compact?: boolean;
}

export function Section({
  id,
  children,
  className,
  containerClassName,
  grain = false,
  ambientGlow = false,
  compact = false,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        'relative overflow-x-clip',
        compact ? 'py-12 sm:py-16' : 'py-16 sm:py-24',
        grain && 'bg-grain',
        ambientGlow && 'glow-ambient',
        className
      )}
    >
      <div
        className={cn(
          'relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8',
          containerClassName
        )}
      >
        {children}
      </div>
    </section>
  );
}

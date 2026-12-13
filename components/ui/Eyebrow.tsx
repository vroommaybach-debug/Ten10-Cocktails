import {type ReactNode} from 'react';
import {cn} from '@/lib/utils';

type EyebrowTone = 'green' | 'yellow' | 'muted';

interface EyebrowProps {
  children: ReactNode;
  tone?: EyebrowTone;
  className?: string;
}

const toneClasses: Record<EyebrowTone, string> = {
  green: 'text-green',
  yellow: 'text-yellow',
  muted: 'text-muted',
};

export function Eyebrow({
  children,
  tone = 'green',
  className,
}: EyebrowProps) {
  return (
    <p className={cn('type-eyebrow mb-3', toneClasses[tone], className)}>
      {children}
    </p>
  );
}

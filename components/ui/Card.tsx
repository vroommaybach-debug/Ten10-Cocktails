import {type ReactNode} from 'react';
import {cn} from '@/lib/utils';

type CardTone = 'default' | 'purple' | 'green';

interface CardProps {
  children: ReactNode;
  tone?: CardTone;
  className?: string;
}

const toneClasses: Record<CardTone, string> = {
  default: 'glass-card',
  purple:
    'border border-purple/50 bg-purple-soft/65 backdrop-blur-md',
  green:
    'border border-green/35 bg-green-deep/35 backdrop-blur-md',
};

export function Card({children, tone = 'default', className}: CardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-6 sm:p-8',
        toneClasses[tone],
        className
      )}
    >
      {children}
    </div>
  );
}

'use client';

import {Minus, Plus} from 'lucide-react';
import {cn} from '@/lib/utils';

interface QuantityStepperProps {
  quantity: number;
  itemName: string;
  min?: number;
  max?: number;
  onChange: (nextQuantity: number) => void;
  className?: string;
}

export function QuantityStepper({
  quantity,
  itemName,
  min = 0,
  max = 99,
  onChange,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-cream/20 bg-purple-soft/50',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label={`Decrease quantity of ${itemName}`}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-l-lg text-cream transition-colors hover:bg-purple/50 disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="min-w-[2.5rem] px-2 text-center text-sm font-bold tabular-nums text-cream"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label={`Increase quantity of ${itemName}`}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-lg text-cream transition-colors hover:bg-purple/50 disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

import type {SelectHTMLAttributes} from 'react';
import {ChevronDown} from 'lucide-react';
import {cn} from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> {
  id: string;
  label: string;
  options: readonly SelectOption[];
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export function Select({
  id,
  label,
  options,
  error,
  hint,
  required,
  className,
  ...rest
}: SelectProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      <label
        htmlFor={id}
        className="flex items-center gap-1 text-sm font-medium text-cream"
      >
        <span>{label}</span>
        {required && (
          <span className="text-yellow" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <select
          id={id}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full min-h-[46px] appearance-none rounded-xl border border-cream/15 bg-ink/85 pl-4 pr-10 py-2.5 text-sm text-cream transition-colors focus:border-yellow focus:outline-none cursor-pointer',
            error && 'border-red-400/80'
          )}
          {...rest}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="bg-ink text-cream"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>

      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import {cn} from '@/lib/utils';

interface BaseFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

type InputFieldProps = BaseFieldProps & {
  multiline?: false;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>;

type TextareaFieldProps = BaseFieldProps & {
  multiline: true;
  rows?: number;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>;

export type FormFieldProps = InputFieldProps | TextareaFieldProps;

const controlClasses =
  'w-full min-h-[46px] rounded-xl border border-cream/15 bg-ink/80 px-4 py-2.5 text-sm text-cream placeholder:text-muted/65 [color-scheme:dark] transition-colors focus:border-yellow focus:outline-none';

export function FormField(props: FormFieldProps) {
  const {id, label, error, hint, required, className} = props;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  let control: React.ReactNode;

  if (props.multiline) {
    const {
      id: _id,
      label: _label,
      error: _error,
      hint: _hint,
      required: _required,
      className: _className,
      multiline: _multiline,
      rows = 4,
      ...textareaProps
    } = props;

    control = (
      <textarea
        id={id}
        rows={rows}
        aria-required={required || undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...textareaProps}
        className={cn(
          controlClasses,
          'min-h-[112px] py-3 resize-y',
          error && 'border-red-400/80'
        )}
      />
    );
  } else {
    const {
      id: _id,
      label: _label,
      error: _error,
      hint: _hint,
      required: _required,
      className: _className,
      multiline: _multiline,
      ...inputProps
    } = props;

    control = (
      <input
        id={id}
        aria-required={required || undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...inputProps}
        className={cn(controlClasses, error && 'border-red-400/80')}
      />
    );
  }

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

      {control}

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

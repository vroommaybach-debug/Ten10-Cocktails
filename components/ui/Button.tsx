import Link from 'next/link';
import {type ReactNode, type ButtonHTMLAttributes} from 'react';
import {cn} from '@/lib/utils';

type ButtonVariant = 'primary' | 'ghost' | 'secondary' | 'green';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

interface LinkButtonProps extends BaseProps {
  href: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

interface NativeButtonProps
  extends BaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> {
  href?: undefined;
}

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-yellow text-ink font-semibold hover:bg-[#ffe066] active:scale-[0.98]',
  ghost:
    'border border-cream/20 bg-transparent text-cream font-medium hover:border-yellow/70 hover:bg-purple-soft/60 active:scale-[0.98]',
  secondary:
    'bg-purple text-cream font-semibold hover:bg-[#6d29c4] active:scale-[0.98]',
  green:
    'bg-green text-ink font-semibold hover:bg-[#34d589] active:scale-[0.98]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-5 sm:px-7 py-3.5 text-sm sm:text-base',
};

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-lg whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color] duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 cursor-pointer';

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    className,
    children,
  } = props;

  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);

  if (props.href !== undefined) {
    const {href, external, onClick, ariaLabel} = props;
    const isExternal =
      external || href.startsWith('http://') || href.startsWith('https://');

    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          aria-label={ariaLabel}
          className={classes}
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        className={classes}
      >
        {children}
      </Link>
    );
  }

  const {
    type = 'button',
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    ...rest
  } = props;

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

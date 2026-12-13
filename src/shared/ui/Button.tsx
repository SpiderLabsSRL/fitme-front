import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from './cn.js';

type Tone = 'cocoa' | 'pink' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

const TONE: Record<Tone, string> = {
  cocoa: 'bg-cocoa text-milk hover:bg-cocoa-soft disabled:bg-cocoa/40',
  pink: 'bg-pink text-cocoa hover:bg-pink-deep disabled:bg-pink/40',
  ghost: 'bg-transparent text-cocoa ring-1 ring-cocoa/30 hover:ring-cocoa hover:bg-cocoa/5',
  danger: 'bg-berry text-white hover:bg-berry/90',
};

const SIZE: Record<Size, string> = {
  md: 'px-6 py-3 text-sm',
  sm: 'px-4 py-2 text-xs',
};

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold tracking-wide ' +
  'transition-colors duration-150 disabled:cursor-not-allowed';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  size?: Size;
  full?: boolean;
  children: ReactNode;
}

export function Button({
  tone = 'cocoa',
  size = 'md',
  full = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(BASE, TONE[tone], SIZE[size], full && 'w-full', className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  to,
  tone = 'cocoa',
  size = 'md',
  full = false,
  className,
  children,
}: {
  to: string;
  tone?: Tone;
  size?: Size;
  full?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={cn(BASE, TONE[tone], SIZE[size], full && 'w-full', className)}>
      {children}
    </Link>
  );
}

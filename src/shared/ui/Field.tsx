import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { useId } from 'react';
import { cn } from './cn.js';

const CONTROL =
  'w-full border-0 border-b-2 border-cocoa/25 bg-transparent px-0 py-2 text-base ' +
  'text-cocoa placeholder:text-cocoa/35 focus:border-berry focus:outline-none';

const LABEL = 'block text-xs font-semibold tracking-wide text-cocoa/70';

function Wrapper({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-berry">{error}</p>
      ) : hint ? (
        <p className="text-xs text-cocoa/55">{hint}</p>
      ) : null}
    </div>
  );
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField({ label, hint, error, className, ...rest }: TextFieldProps) {
  const generated = useId();
  const id = rest.id ?? generated;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <input id={id} className={cn(CONTROL, className)} {...rest} />
    </Wrapper>
  );
}

export interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextAreaField({ label, hint, error, className, ...rest }: TextAreaFieldProps) {
  const generated = useId();
  const id = rest.id ?? generated;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <textarea id={id} rows={3} className={cn(CONTROL, 'resize-y', className)} {...rest} />
    </Wrapper>
  );
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function SelectField({
  label,
  hint,
  error,
  className,
  children,
  ...rest
}: SelectFieldProps) {
  const generated = useId();
  const id = rest.id ?? generated;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <select id={id} className={cn(CONTROL, className)} {...rest}>
        {children}
      </select>
    </Wrapper>
  );
}

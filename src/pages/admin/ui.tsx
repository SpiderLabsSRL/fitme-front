import type { ReactNode } from 'react';
import { cn } from '@/shared/ui/cn.js';

/** Piezas del panel: densas, legibles, sin adornos. Se usan todos los días. */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold text-panel-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-panel-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn('border border-panel-line bg-white p-5', className)}>{children}</section>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto border border-panel-line bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-panel-line bg-panel/60 text-left">
            {head.map((label) => (
              <th key={label} className="px-3 py-2 font-semibold text-panel-muted">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <tr className="border-b border-panel-line/70 last:border-0">{children}</tr>;
}

export function Cell({
  children,
  align = 'left',
  className,
}: {
  children: ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  return (
    <td className={cn('px-3 py-2.5 align-top', align === 'right' && 'text-right', className)}>
      {children}
    </td>
  );
}

const TAGS = {
  pending: 'bg-amber-100 text-amber-900',
  done: 'bg-emerald-100 text-emerald-900',
  off: 'bg-panel-line text-panel-muted',
  alert: 'bg-berry/10 text-berry',
} as const;

export function Tag({ tone, children }: { tone: keyof typeof TAGS; children: ReactNode }) {
  return (
    <span className={cn('inline-block px-2 py-0.5 text-xs font-semibold', TAGS[tone])}>
      {children}
    </span>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-panel-line bg-white px-4 py-3">
      <p className="text-xs text-panel-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-panel-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-panel-muted">{hint}</p> : null}
    </div>
  );
}

export const inputClass =
  'w-full border border-panel-line bg-white px-3 py-2 text-sm text-panel-ink ' +
  'placeholder:text-panel-muted/70 focus:border-panel-ink focus:outline-none';

export function Labeled({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-panel-muted">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-panel-muted">{hint}</span> : null}
    </label>
  );
}

/** Los montos se escriben en bolivianos y se guardan en centavos. */
export function bsToCents(value: string): number {
  const normalized = value.replace(/\s/g, '').replace(',', '.');
  const amount = Number(normalized);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

export function centsToBs(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return '';
  return (cents / 100).toFixed(2).replace(/\.00$/, '');
}

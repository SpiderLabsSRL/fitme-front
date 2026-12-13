import { formatBs } from './money.js';

/**
 * El precio con descuento muestra lo que valía antes y lo que se ahorra, en
 * bolivianos. "Ahorras Bs 45" le dice más a alguien que está decidiendo que
 * un "-15 %".
 */
export function Price({
  baseCents,
  finalCents,
  size = 'md',
  onDark = false,
}: {
  baseCents: number;
  finalCents: number;
  size?: 'md' | 'lg';
  onDark?: boolean;
}) {
  const discounted = finalCents < baseCents;
  const accent = onDark ? 'text-pink' : 'text-berry';
  const muted = onDark ? 'text-milk/50' : 'text-cocoa/45';
  const main = size === 'lg' ? 'text-3xl' : 'text-lg';

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className={`${main} font-bold ${discounted ? accent : onDark ? 'text-milk' : 'text-cocoa'}`}>
        {formatBs(finalCents)}
      </span>
      {discounted ? (
        <>
          <span className={`text-sm line-through ${muted}`}>{formatBs(baseCents)}</span>
          <span className={`text-xs font-semibold ${accent}`}>
            Ahorrás {formatBs(baseCents - finalCents)}
          </span>
        </>
      ) : null}
    </div>
  );
}

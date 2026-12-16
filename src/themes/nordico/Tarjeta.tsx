import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { TarjetaProps } from '../contract.js';

/** Cuántas muestras de color entran antes de contar el resto. */
const MUESTRAS_VISIBLES = 4;

/**
 * La prenda se apoya en un rectángulo de papel un tono más hondo, y debajo
 * va el dato en el orden en que se lee: qué es, cuánto cuesta, en qué
 * colores. Sin caja, sin sombra, sin borde redondeado.
 */
export function Tarjeta({ prenda }: TarjetaProps) {
  const portada = prenda.images[0];
  const rebajada = prenda.fromPriceCents < prenda.fromBasePriceCents;
  const muestras = prenda.colors.slice(0, MUESTRAS_VISIBLES);
  const restantes = prenda.colors.length - muestras.length;

  return (
    <Link to={`/prenda/${prenda.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-butter-deep">
        {portada ? (
          <img
            src={portada.cardUrl}
            alt={portada.alt}
            loading="lazy"
            width={portada.width}
            height={portada.height}
            style={
              portada.placeholder
                ? { backgroundImage: `url(${portada.placeholder})`, backgroundSize: 'cover' }
                : undefined
            }
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              prenda.isSoldOut ? 'opacity-40' : 'group-hover:opacity-85'
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-cocoa/35">
            Sin foto todavía
          </div>
        )}

        {prenda.isSoldOut ? (
          <span className="absolute left-3 top-3 bg-butter px-2 py-1 text-[0.65rem] font-semibold tracking-[0.12em] text-cocoa">
            AGOTADO
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-sm font-medium leading-snug text-cocoa">{prenda.name}</h3>

      <div className="mt-1 flex items-baseline gap-2">
        <span className={`text-sm ${rebajada ? 'font-semibold text-berry' : 'text-cocoa/85'}`}>
          {formatBs(prenda.fromPriceCents)}
        </span>
        {rebajada ? (
          <span className="text-xs text-cocoa/50 line-through">
            {formatBs(prenda.fromBasePriceCents)}
          </span>
        ) : null}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        {muestras.map((color) => (
          <span
            key={color.id}
            title={color.name}
            className={`h-2.5 w-2.5 ring-1 ring-cocoa/15 ${color.available > 0 ? '' : 'opacity-30'}`}
            style={{ backgroundColor: color.hex }}
          />
        ))}
        {restantes > 0 ? <span className="text-[0.65rem] text-cocoa/60">+{restantes}</span> : null}
      </div>
    </Link>
  );
}

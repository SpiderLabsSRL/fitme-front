import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { TarjetaProps } from '../contract.js';

/**
 * Sin tarjeta, sin sombra, sin borde: la prenda flota sobre el cacao, igual
 * que en el catálogo impreso. Lo que separa un producto del otro es el aire.
 */
export function Tarjeta({ prenda }: TarjetaProps) {
  const portada = prenda.images[0];
  const rebajada = prenda.fromPriceCents < prenda.fromBasePriceCents;

  return (
    <Link to={`/prenda/${prenda.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden">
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
            className={`h-full w-full object-contain transition-opacity duration-200 ${
              prenda.isSoldOut ? 'opacity-35' : 'group-hover:opacity-90'
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-milk/30">
            Sin foto todavía
          </div>
        )}

        {prenda.isSoldOut ? (
          <span className="absolute left-0 top-3 bg-milk px-3 py-1 text-xs font-bold tracking-widest text-cocoa">
            AGOTADO
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug text-milk">{prenda.name}</h3>

      <p className="mt-1 text-xs text-milk/55">
        {prenda.sizes.map((talla) => talla.name).join(' · ')}
      </p>

      <div className="mt-2 flex items-baseline gap-3">
        <span className={`text-base font-bold ${rebajada ? 'text-pink' : 'text-milk'}`}>
          {formatBs(prenda.fromPriceCents)}
        </span>
        {rebajada ? (
          <span className="text-xs text-milk/45 line-through">
            {formatBs(prenda.fromBasePriceCents)}
          </span>
        ) : null}
      </div>

      {rebajada ? (
        <p className="mt-1 text-xs font-semibold text-pink">
          Ahorrás {formatBs(prenda.fromBasePriceCents - prenda.fromPriceCents)}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {prenda.colors.map((color) => (
          <span
            key={color.id}
            title={color.name}
            className={`h-3.5 w-3.5 rounded-full ring-1 ring-milk/30 ${
              color.available > 0 ? '' : 'opacity-25'
            }`}
            style={{ backgroundColor: color.hex }}
          />
        ))}
      </div>
    </Link>
  );
}

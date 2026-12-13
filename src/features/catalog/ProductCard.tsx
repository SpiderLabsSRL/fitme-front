import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { PublicProduct } from '@/shared/api/types.js';

/**
 * Sin tarjeta, sin sombra, sin borde: la prenda flota sobre el cacao, igual
 * que en el catálogo impreso. Lo que separa un producto del otro es el aire.
 */
export function ProductCard({ product }: { product: PublicProduct }) {
  const cover = product.images[0];
  const discounted = product.fromPriceCents < product.fromBasePriceCents;

  return (
    <Link to={`/prenda/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden">
        {cover ? (
          <img
            src={cover.cardUrl}
            alt={cover.alt}
            loading="lazy"
            width={800}
            height={1000}
            style={cover.placeholder ? { backgroundImage: `url(${cover.placeholder})`, backgroundSize: 'cover' } : undefined}
            className={`h-full w-full object-contain transition-opacity duration-200 ${
              product.isSoldOut ? 'opacity-35' : 'group-hover:opacity-90'
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-milk/30">
            Sin foto todavía
          </div>
        )}

        {product.isSoldOut ? (
          <span className="absolute left-0 top-3 bg-milk px-3 py-1 text-xs font-bold tracking-widest text-cocoa">
            AGOTADO
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug text-milk">{product.name}</h3>

      <p className="mt-1 text-xs text-milk/55">
        {product.sizes.map((size) => size.name).join(' · ')}
      </p>

      <div className="mt-2 flex items-baseline gap-3">
        <span className={`text-base font-bold ${discounted ? 'text-pink' : 'text-milk'}`}>
          {formatBs(product.fromPriceCents)}
        </span>
        {discounted ? (
          <span className="text-xs text-milk/45 line-through">
            {formatBs(product.fromBasePriceCents)}
          </span>
        ) : null}
      </div>

      {discounted ? (
        <p className="mt-1 text-xs font-semibold text-pink">
          Ahorrás {formatBs(product.fromBasePriceCents - product.fromPriceCents)}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {product.colors.map((color) => (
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

import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { FichaProps } from '../contract.js';

/**
 * Las fotos se apilan y el detalle queda fijo al costado: se mira la prenda
 * bajando, no apretando miniaturas. En pantalla chica no hay lugar para
 * apilar, así que ahí sí se pasa de una foto a la otra.
 */
export function Ficha({
  prenda,
  galeria,
  fotoActiva,
  onFoto,
  colorId,
  onColor,
  tallaId,
  onTalla,
  tallas,
  variante,
  agregada,
  onAgregar,
}: FichaProps) {
  const foto = galeria[Math.min(fotoActiva, galeria.length - 1)];
  const base = variante?.basePriceCents ?? prenda.fromBasePriceCents;
  const final = variante?.finalPriceCents ?? prenda.fromPriceCents;
  const rebajada = final < base;

  const sinFoto = (
    <div className="flex aspect-[4/5] items-center justify-center bg-butter-deep text-sm text-cocoa/35">
      Sin foto todavía
    </div>
  );

  return (
    <article className="px-5 pb-24 pt-6 sm:px-10">
      <Link to="/" className="text-sm text-cocoa/65 hover:text-cocoa">
        Volver al catálogo
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          {/* Pantalla grande: todas las fotos, una debajo de la otra. */}
          <div className="hidden space-y-2 lg:block">
            {galeria.length === 0
              ? sinFoto
              : galeria.map((imagen) => (
                  <img
                    key={imagen.id}
                    src={imagen.fullUrl}
                    alt={imagen.alt}
                    width={imagen.width}
                    height={imagen.height}
                    className="aspect-[4/5] w-full bg-butter-deep object-cover"
                  />
                ))}
          </div>

          {/* Pantalla chica: una foto a la vez. */}
          <div className="lg:hidden">
            {foto ? (
              <img
                src={foto.fullUrl}
                alt={foto.alt}
                width={foto.width}
                height={foto.height}
                className="aspect-[4/5] w-full bg-butter-deep object-cover"
              />
            ) : (
              sinFoto
            )}

            {galeria.length > 1 ? (
              <div className="mt-3 flex gap-2">
                {galeria.map((imagen, indice) => (
                  <button
                    key={imagen.id}
                    type="button"
                    onClick={() => onFoto(indice)}
                    aria-label={`Ver foto ${indice + 1}`}
                    aria-current={indice === fotoActiva}
                    className={`h-0.5 flex-1 ${indice === fotoActiva ? 'bg-cocoa' : 'bg-cocoa/20'}`}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-cocoa">
            {prenda.name}
          </h1>
          {prenda.category ? (
            <p className="mt-1.5 text-sm text-cocoa/60">{prenda.category.name}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={`text-xl ${rebajada ? 'font-semibold text-berry' : 'text-cocoa'}`}>
              {formatBs(final)}
            </span>
            {rebajada ? (
              <>
                <span className="text-sm text-cocoa/50 line-through">{formatBs(base)}</span>
                <span className="text-sm text-berry">Ahorrás {formatBs(base - final)}</span>
              </>
            ) : null}
          </div>
          {variante?.discountLabel ? (
            <p className="mt-1.5 text-xs text-berry">{variante.discountLabel}</p>
          ) : null}

          {prenda.description ? (
            <p className="prose-fitme mt-7 text-sm leading-relaxed text-cocoa/80">
              {prenda.description}
            </p>
          ) : null}

          <fieldset className="mt-10">
            <legend className="text-sm text-cocoa/60">Color</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {prenda.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onColor(color.id)}
                  aria-pressed={colorId === color.id}
                  className={`flex items-center gap-2 border px-3 py-2 text-sm ${
                    colorId === color.id
                      ? 'border-cocoa text-cocoa'
                      : 'border-cocoa/25 text-cocoa/80 hover:border-cocoa/55'
                  } ${color.available === 0 ? 'opacity-40' : ''}`}
                >
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 ring-1 ring-cocoa/15"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="text-sm text-cocoa/60">Talla</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {tallas.map((candidata) => {
                const agotada = candidata.available <= 0;
                return (
                  <button
                    key={candidata.id}
                    type="button"
                    disabled={agotada}
                    onClick={() => onTalla(candidata.sizeId)}
                    aria-pressed={tallaId === candidata.sizeId}
                    className={`min-w-12 border px-3 py-2 text-sm ${
                      tallaId === candidata.sizeId
                        ? 'border-cocoa text-cocoa'
                        : 'border-cocoa/25 text-cocoa/80 hover:border-cocoa/55'
                    } ${agotada ? 'cursor-not-allowed border-cocoa/15 text-cocoa/40 line-through' : ''}`}
                  >
                    {candidata.sizeName}
                  </button>
                );
              })}
            </div>
            {variante?.availability === 'ULTIMAS' ? (
              <p className="mt-3 text-xs text-berry">Quedan {variante.available} en esta talla</p>
            ) : null}
          </fieldset>

          <div className="mt-10">
            <button
              type="button"
              onClick={onAgregar}
              disabled={!variante || variante.available <= 0}
              className="w-full bg-cocoa px-6 py-4 text-sm font-medium tracking-wide text-butter transition-colors hover:bg-cocoa-soft disabled:cursor-not-allowed disabled:bg-cocoa/25"
            >
              {!variante
                ? 'Elegí color y talla'
                : variante.available <= 0
                  ? 'Agotado en esta talla'
                  : 'Agregar al carrito'}
            </button>

            {agregada ? (
              <div className="mt-3 flex items-center justify-between border-t border-cocoa/20 pt-3 text-sm text-cocoa">
                <span>Lo agregamos a tu carrito.</span>
                <Link to="/carrito" className="underline underline-offset-4">
                  Ver carrito
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

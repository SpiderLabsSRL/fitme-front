import { Link } from 'react-router-dom';
import { formatBs } from '@/shared/ui/money.js';
import type { FichaProps } from '../contract.js';

/**
 * Fotos a la izquierda, decisión a la derecha y fija: color, talla, botón.
 *
 * Las tallas van en una cuadrícula pareja en vez de una fila que se acomoda
 * sola, porque así cada talla cae siempre en el mismo lugar y se elige sin
 * leer. La agotada se muestra tachada en lugar de desaparecer: que falte la
 * M es información, y esconderla hace pensar que esa talla no existe.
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
    <div className="flex aspect-[3/4] items-center justify-center bg-butter-deep text-[0.7rem] uppercase tracking-[0.14em] text-cocoa/35">
      Sin foto todavía
    </div>
  );

  return (
    <article className="pb-24">
      <nav className="px-4 py-4 text-[0.65rem] uppercase tracking-[0.16em] text-cocoa/55 sm:px-6">
        <Link to="/" className="hover:text-cocoa">
          Catálogo
        </Link>
        <span className="mx-2">/</span>
        <span className="text-cocoa">{prenda.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12 lg:pr-6">
        <div>
          {/* Pantalla grande: la galería entera, apilada. */}
          <div className="hidden lg:block">
            {galeria.length === 0
              ? sinFoto
              : galeria.map((imagen) => (
                  <img
                    key={imagen.id}
                    src={imagen.fullUrl}
                    alt={imagen.alt}
                    width={imagen.width}
                    height={imagen.height}
                    className="aspect-[3/4] w-full bg-butter-deep object-cover"
                  />
                ))}
          </div>

          {/* Pantalla chica: una foto, y una barra que dice cuántas quedan. */}
          <div className="lg:hidden">
            {foto ? (
              <img
                src={foto.fullUrl}
                alt={foto.alt}
                width={foto.width}
                height={foto.height}
                className="aspect-[3/4] w-full bg-butter-deep object-cover"
              />
            ) : (
              sinFoto
            )}

            {galeria.length > 1 ? (
              <div className="mt-2 flex gap-1 px-4">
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

        <div className="px-4 sm:px-6 lg:sticky lg:top-28 lg:self-start lg:px-0">
          <h1 className="text-center font-display text-xl font-semibold leading-snug text-cocoa lg:text-2xl">
            {prenda.name}
          </h1>
          {prenda.category ? (
            <p className="mt-2 text-center text-[0.65rem] uppercase tracking-[0.16em] text-cocoa/55">
              {prenda.category.name}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
            <span className={`text-lg ${rebajada ? 'font-semibold text-berry' : 'text-cocoa'}`}>
              {formatBs(final)}
            </span>
            {rebajada ? (
              <>
                <span className="text-sm text-cocoa/45 line-through">{formatBs(base)}</span>
                <span className="text-sm font-medium text-berry">
                  Ahorrás {formatBs(base - final)}
                </span>
              </>
            ) : null}
          </div>
          {variante?.discountLabel ? (
            <p className="mt-1.5 text-center text-xs text-berry">{variante.discountLabel}</p>
          ) : null}

          <fieldset className="mt-8">
            <legend className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cocoa">
              Color
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {prenda.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onColor(color.id)}
                  aria-label={color.name}
                  aria-pressed={colorId === color.id}
                  title={color.name}
                  className={`h-7 w-7 rounded-full ring-1 ring-cocoa/25 ring-offset-2 ring-offset-[var(--color-butter)] ${
                    colorId === color.id ? 'ring-2 ring-cocoa' : ''
                  } ${color.available === 0 ? 'opacity-35' : ''}`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cocoa">
              Talla
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {tallas.map((candidata) => {
                const agotada = candidata.available <= 0;
                return (
                  <button
                    key={candidata.id}
                    type="button"
                    disabled={agotada}
                    onClick={() => onTalla(candidata.sizeId)}
                    aria-pressed={tallaId === candidata.sizeId}
                    className={`border py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.1em] ${
                      tallaId === candidata.sizeId
                        ? 'border-cocoa bg-cocoa text-butter'
                        : 'border-cocoa/25 text-cocoa/85 hover:border-cocoa'
                    } ${agotada ? 'cursor-not-allowed border-cocoa/15 text-cocoa/35 line-through' : ''}`}
                  >
                    {candidata.sizeName}
                  </button>
                );
              })}
            </div>
            {variante?.availability === 'ULTIMAS' ? (
              <p className="mt-3 text-xs font-medium text-berry">
                Quedan {variante.available} en esta talla
              </p>
            ) : null}
          </fieldset>

          <div className="mt-8">
            <button
              type="button"
              onClick={onAgregar}
              disabled={!variante || variante.available <= 0}
              className="w-full bg-cocoa px-6 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-butter transition-colors hover:bg-cocoa-soft disabled:cursor-not-allowed disabled:bg-cocoa/25"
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

          {prenda.description ? (
            <p className="prose-fitme mt-8 border-t border-cocoa/15 pt-6 text-sm leading-relaxed text-cocoa/75">
              {prenda.description}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

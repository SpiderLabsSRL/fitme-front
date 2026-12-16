import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui/Button.js';
import { Price } from '@/shared/ui/Price.js';
import type { FichaProps } from '../contract.js';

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

  return (
    <article className="mx-auto max-w-6xl px-5 py-10 sm:px-12 sm:py-16">
      <Link to="/" className="text-sm text-cocoa/55 hover:text-cocoa">
        Volver al catálogo
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="aspect-[4/5] bg-cocoa">
            {foto ? (
              <img
                src={foto.fullUrl}
                alt={foto.alt}
                width={foto.width}
                height={foto.height}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-milk/30">
                Sin foto todavía
              </div>
            )}
          </div>

          {galeria.length > 1 ? (
            <div className="mt-3 flex gap-3">
              {galeria.map((miniatura, indice) => (
                <button
                  key={miniatura.id}
                  type="button"
                  onClick={() => onFoto(indice)}
                  aria-label={`Ver foto ${indice + 1}`}
                  className={`h-20 w-16 bg-cocoa ${
                    indice === fotoActiva ? 'ring-2 ring-berry' : 'opacity-70'
                  }`}
                >
                  <img src={miniatura.thumbUrl} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h1 className="type-title">{prenda.name}</h1>
          {prenda.category ? (
            <p className="mt-2 text-sm text-cocoa/55">{prenda.category.name}</p>
          ) : null}

          <div className="mt-6">
            <Price
              baseCents={variante?.basePriceCents ?? prenda.fromBasePriceCents}
              finalCents={variante?.finalPriceCents ?? prenda.fromPriceCents}
              size="lg"
            />
            {variante?.discountLabel ? (
              <p className="mt-2 text-xs font-semibold tracking-wide text-berry">
                {variante.discountLabel}
              </p>
            ) : null}
          </div>

          {prenda.description ? (
            <p className="prose-fitme mt-6 text-sm leading-relaxed text-cocoa/75">
              {prenda.description}
            </p>
          ) : null}

          <fieldset className="mt-9">
            <legend className="text-xs font-semibold tracking-wide text-cocoa/70">Color</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {prenda.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onColor(color.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-sm ${
                    colorId === color.id
                      ? 'bg-cocoa text-milk'
                      : 'text-cocoa ring-1 ring-cocoa/20 hover:ring-cocoa/50'
                  } ${color.available === 0 ? 'opacity-45' : ''}`}
                >
                  <span
                    aria-hidden
                    className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="text-xs font-semibold tracking-wide text-cocoa/70">Talla</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {tallas.map((candidata) => {
                const agotada = candidata.available <= 0;
                return (
                  <button
                    key={candidata.id}
                    type="button"
                    disabled={agotada}
                    onClick={() => onTalla(candidata.sizeId)}
                    className={`min-w-14 px-4 py-2 text-sm font-semibold ${
                      tallaId === candidata.sizeId
                        ? 'bg-cocoa text-milk'
                        : 'text-cocoa ring-1 ring-cocoa/20 hover:ring-cocoa/50'
                    } ${agotada ? 'cursor-not-allowed text-cocoa/35 line-through ring-cocoa/10' : ''}`}
                  >
                    {candidata.sizeName}
                  </button>
                );
              })}
            </div>
            {variante?.availability === 'ULTIMAS' ? (
              <p className="mt-3 text-xs font-semibold text-berry">
                Quedan {variante.available} en esta talla
              </p>
            ) : null}
          </fieldset>

          <div className="mt-9 space-y-3">
            <Button onClick={onAgregar} disabled={!variante || variante.available <= 0} full tone="pink">
              {!variante
                ? 'Elegí color y talla'
                : variante.available <= 0
                  ? 'Agotado en esta talla'
                  : 'Agregar al carrito'}
            </Button>

            {agregada ? (
              <div className="flex items-center justify-between bg-pink/35 px-4 py-3 text-sm text-cocoa">
                <span>Lo agregamos a tu carrito.</span>
                <Link to="/carrito" className="font-semibold underline underline-offset-4">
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

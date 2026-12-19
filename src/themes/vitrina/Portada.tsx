import { Link } from 'react-router-dom';
import type { PortadaProps } from '../contract.js';

/**
 * La portada de una vidriera: una sola foto a sangre, el nombre encima y un
 * botón duro. Sin foto todavía, el nombre ocupa la pantalla igual, porque
 * una tienda recién abierta no puede verse como una página rota.
 *
 * La foto va recortada a propósito —acá sí— porque esta portada es un cartel
 * y no una ficha: lo que se recorta es fondo, y el gesto es el tamaño. Por
 * eso se encuadra arriba, que es donde está la prenda en una foto de ropa.
 */
export function Portada({ nombre, tienda, destacada }: PortadaProps) {
  const foto = destacada?.images[0];
  const bajada = tienda?.shippingNote?.trim() || 'Envíos a todo el país';

  if (!foto) {
    return (
      <section className="border-b border-cocoa/15 px-4 py-24 text-center sm:px-6 sm:py-32">
        <h1
          className="font-display text-[clamp(2rem,9vw,6rem)] font-bold uppercase leading-[0.95] tracking-[0.08em] text-cocoa"
          style={{ fontStretch: '115%' }}
        >
          {nombre}
        </h1>
        <p className="mt-5 text-xs uppercase tracking-[0.2em] text-cocoa/60">{bajada}</p>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="aspect-[4/5] w-full overflow-hidden bg-butter-deep sm:aspect-[21/9]">
        <img
          src={foto.fullUrl}
          alt={foto.alt}
          width={foto.width}
          height={foto.height}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/*
        La franja oscura no es decoración: es lo único que garantiza que el
        nombre se lea sobre una foto clara.
      */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 px-4 pb-8 text-center sm:px-6 sm:pb-12">
        <h1
          className="font-display text-[clamp(1.75rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-[0.08em] text-white"
          style={{ fontStretch: '115%' }}
        >
          {nombre}
        </h1>

        <Link
          to="/"
          className="mt-5 inline-block bg-white px-9 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cocoa hover:bg-white/90"
        >
          Ver el catálogo
        </Link>
      </div>
    </section>
  );
}

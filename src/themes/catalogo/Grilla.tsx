import { Tarjeta } from './Tarjeta.js';
import { Estado } from './Estado.js';
import type { GrillaProps } from '../contract.js';

/** El lienzo cacao: las prendas recortadas sobre fondo oscuro, sin cajas. */
export function Grilla({ prendas, cargando, error, vacio }: GrillaProps) {
  return (
    <>
      {/* El filo del print separa el papel del lienzo oscuro. */}
      <div aria-hidden className="leopard-rule h-10 w-full" />

      <section className="bg-cocoa px-5 py-14 text-milk sm:px-12 sm:py-20">
        <div className="mx-auto max-w-6xl">
          {cargando ? (
            <p className="text-sm text-milk/60">Buscando prendas…</p>
          ) : error ? (
            <p role="alert" className="border-l-2 border-pink bg-milk/10 px-4 py-3 text-sm text-milk">
              No pudimos cargar el catálogo. Probá recargar la página.
            </p>
          ) : vacio ? (
            <div className="[&_h2]:text-milk [&_p]:text-milk/70">
              {vacio === 'sin-resultados' ? (
                <Estado
                  tono="vacio"
                  titulo="No hay prendas con ese filtro"
                  detalle="Probá con otra categoría o buscá por otro nombre."
                />
              ) : (
                <Estado
                  tono="vacio"
                  titulo="Todavía no hay prendas en la tienda"
                  detalle="Estamos cargando la nueva temporada. Volvé en un rato."
                />
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-4">
              {prendas.map((prenda) => (
                <Tarjeta key={prenda.id} prenda={prenda} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

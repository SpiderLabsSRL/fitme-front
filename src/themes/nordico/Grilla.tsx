import { Tarjeta } from './Tarjeta.js';
import { Estado } from './Estado.js';
import type { GrillaProps } from '../contract.js';

/** Grilla pareja sobre papel: el aire entre prendas es toda la separación. */
export function Grilla({ prendas, cargando, error, vacio }: GrillaProps) {
  return (
    <section className="px-5 pb-24 pt-8 sm:px-10 sm:pb-32">
      {cargando ? (
        <Estado tono="cargando" titulo="Buscando prendas…" />
      ) : error ? (
        <Estado
          tono="error"
          titulo="No pudimos cargar el catálogo"
          detalle="Probá recargar la página."
        />
      ) : vacio === 'sin-resultados' ? (
        <Estado
          tono="vacio"
          titulo="No hay prendas con ese filtro"
          detalle="Probá con otra categoría o buscá por otro nombre."
        />
      ) : vacio ? (
        <Estado
          tono="vacio"
          titulo="Todavía no hay prendas en la tienda"
          detalle="Estamos cargando la nueva temporada. Volvé en un rato."
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-12 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {prendas.map((prenda) => (
            <Tarjeta key={prenda.id} prenda={prenda} />
          ))}
        </div>
      )}
    </section>
  );
}

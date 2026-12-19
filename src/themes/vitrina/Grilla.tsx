import { Tarjeta } from './Tarjeta.js';
import { Estado } from './Estado.js';
import type { GrillaProps } from '../contract.js';

/**
 * Las prendas pegadas entre sí, de borde a borde de la pantalla. Sin
 * separación la página se lee como una vidriera y no como una lista, que es
 * justamente la diferencia con el tema nórdico.
 */
export function Grilla({ prendas, cargando, error, vacio }: GrillaProps) {
  if (cargando || error || vacio) {
    return (
      <section className="px-4 pb-24 pt-6 sm:px-6">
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
        ) : (
          <Estado
            tono="vacio"
            titulo="Todavía no hay prendas en la tienda"
            detalle="Estamos cargando la nueva temporada. Volvé en un rato."
          />
        )}
      </section>
    );
  }

  return (
    <section className="grid grid-cols-2 pb-16 sm:grid-cols-3 lg:grid-cols-4">
      {prendas.map((prenda) => (
        <Tarjeta key={prenda.id} prenda={prenda} />
      ))}
    </section>
  );
}

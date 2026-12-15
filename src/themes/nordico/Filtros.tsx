import type { FiltrosProps } from '../contract.js';

/**
 * Una sola fila: las categorías como texto plano con un filo fino bajo la
 * activa, y la búsqueda a la derecha sobre una línea. No hay botones, no hay
 * cajas; la navegación es tipografía.
 */
export function Filtros({
  categorias,
  categoria,
  busqueda,
  soloDescuento,
  onCategoria,
  onBusqueda,
  onSoloDescuento,
}: FiltrosProps) {
  const filo = (activa: boolean) =>
    `border-b pb-1 text-sm transition-colors ${
      activa ? 'border-cocoa text-cocoa' : 'border-transparent text-cocoa/65 hover:text-cocoa'
    }`;

  return (
    <div className="border-b border-cocoa/12 px-5 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 py-5">
        <nav className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <button type="button" onClick={() => onCategoria(null)} className={filo(!categoria)}>
            Todo
          </button>
          {categorias.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoria(item.slug)}
              className={filo(categoria === item.slug)}
            >
              {item.name}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-end gap-x-7 gap-y-3">
          <label className="flex items-center gap-2 pb-1 text-sm text-cocoa/70">
            <input
              type="checkbox"
              checked={soloDescuento}
              onChange={(event) => onSoloDescuento(event.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--color-berry)]"
            />
            Sólo con descuento
          </label>

          <input
            type="search"
            value={busqueda ?? ''}
            onChange={(event) => onBusqueda(event.target.value || null)}
            placeholder="Buscar"
            aria-label="Buscar una prenda"
            className="w-40 border-0 border-b border-cocoa/25 bg-transparent pb-1 text-sm text-cocoa placeholder:text-cocoa/50 focus:border-cocoa focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

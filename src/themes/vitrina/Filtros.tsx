import type { FiltrosProps } from '../contract.js';

/**
 * Las categorías como pastillas duras: la elegida se rellena en negro. Es
 * más ruidoso que un subrayado, y acá conviene, porque en esta grilla sin
 * aire el filtro es lo único que ordena la pantalla.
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
  const pastilla = (activa: boolean) =>
    `whitespace-nowrap border px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
      activa
        ? 'border-cocoa bg-cocoa text-butter'
        : 'border-cocoa/25 text-cocoa/75 hover:border-cocoa'
    }`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-5 sm:px-6">
      <nav className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onCategoria(null)} className={pastilla(!categoria)}>
          Todo
        </button>
        {categorias.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onCategoria(item.slug)}
            className={pastilla(categoria === item.slug)}
          >
            {item.name}
          </button>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-cocoa/75">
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
          placeholder="BUSCAR"
          aria-label="Buscar una prenda"
          className="w-44 border border-cocoa/25 bg-transparent px-3 py-2 text-[0.7rem] uppercase tracking-[0.14em] text-cocoa placeholder:text-cocoa/40 focus:border-cocoa focus:outline-none"
        />
      </div>
    </div>
  );
}

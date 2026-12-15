import type { FiltrosProps } from '../contract.js';

export function Filtros({
  categorias,
  categoria,
  busqueda,
  soloDescuento,
  onCategoria,
  onBusqueda,
  onSoloDescuento,
}: FiltrosProps) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 sm:px-12 sm:pb-16">
      <nav className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
        <button
          type="button"
          onClick={() => onCategoria(null)}
          className={`text-xl font-semibold underline-offset-8 sm:text-2xl ${
            categoria ? 'text-cocoa/45 hover:text-cocoa' : 'text-cocoa underline'
          }`}
        >
          Todo
        </button>
        {categorias.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onCategoria(item.slug)}
            className={`text-xl font-semibold underline-offset-8 sm:text-2xl ${
              categoria === item.slug ? 'text-cocoa underline' : 'text-cocoa/45 hover:text-cocoa'
            }`}
          >
            {item.name}
          </button>
        ))}
      </nav>

      <div className="mt-9 flex flex-wrap items-center gap-4">
        <input
          type="search"
          value={busqueda ?? ''}
          onChange={(event) => onBusqueda(event.target.value || null)}
          placeholder="Buscar una prenda"
          aria-label="Buscar una prenda"
          className="w-full max-w-xs border-0 border-b-2 border-cocoa/25 bg-transparent py-2 text-base text-cocoa placeholder:text-cocoa/35 focus:border-berry focus:outline-none"
        />
        <label className="flex items-center gap-2 text-sm text-cocoa/70">
          <input
            type="checkbox"
            checked={soloDescuento}
            onChange={(event) => onSoloDescuento(event.target.checked)}
            className="h-4 w-4 accent-[#8C2F4D]"
          />
          Sólo con descuento
        </label>
      </div>
    </div>
  );
}

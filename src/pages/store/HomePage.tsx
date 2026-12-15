import { useSearchParams } from 'react-router-dom';
import { useCategories, useProducts, useStoreInfo } from '@/features/catalog/catalog.api.js';
import { ProductCard } from '@/features/catalog/ProductCard.js';
import { EmptyState } from '@/shared/ui/Feedback.js';

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const { data: store } = useStoreInfo();
  const category = params.get('categoria') ?? undefined;
  const search = params.get('q') ?? undefined;
  const onlyDiscounted = params.get('promo') === '1';

  const categories = useCategories();
  const products = useProducts({ category, search, onlyDiscounted });

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  return (
    <>
      {/*
        La portada del catálogo es el logo gigante y una pregunta: qué estás
        buscando. Eso es exactamente lo que necesita alguien que entra.
      */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:px-12 sm:pb-16 sm:pt-20">
        <h1 className="type-display text-pink-deep">{store?.name ?? 'FITMÉ'}</h1>

        <p className="mt-8 text-2xl font-light text-cocoa sm:text-3xl">¿Qué estás buscando?</p>

        <nav className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button
            type="button"
            onClick={() => setParam('categoria', null)}
            className={`text-xl font-semibold underline-offset-8 sm:text-2xl ${
              category ? 'text-cocoa/45 hover:text-cocoa' : 'text-cocoa underline'
            }`}
          >
            Todo
          </button>
          {categories.data?.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setParam('categoria', item.slug)}
              className={`text-xl font-semibold underline-offset-8 sm:text-2xl ${
                category === item.slug ? 'text-cocoa underline' : 'text-cocoa/45 hover:text-cocoa'
              }`}
            >
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <input
            type="search"
            value={search ?? ''}
            onChange={(event) => setParam('q', event.target.value || null)}
            placeholder="Buscar una prenda"
            aria-label="Buscar una prenda"
            className="w-full max-w-xs border-0 border-b-2 border-cocoa/25 bg-transparent py-2 text-base text-cocoa placeholder:text-cocoa/35 focus:border-berry focus:outline-none"
          />
          <label className="flex items-center gap-2 text-sm text-cocoa/70">
            <input
              type="checkbox"
              checked={onlyDiscounted}
              onChange={(event) => setParam('promo', event.target.checked ? '1' : null)}
              className="h-4 w-4 accent-[#8C2F4D]"
            />
            Sólo con descuento
          </label>
        </div>
      </section>

      <div aria-hidden className="leopard-rule h-10 w-full" />

      {/* El lienzo cacao: las prendas recortadas sobre fondo oscuro, sin cajas. */}
      <section className="bg-cocoa px-5 py-14 sm:px-12 sm:py-20">
        <div className="mx-auto max-w-6xl">
          {products.isPending ? (
            <p className="text-sm text-milk/60">Buscando prendas…</p>
          ) : products.isError ? (
            <p
              role="alert"
              className="border-l-2 border-pink bg-milk/10 px-4 py-3 text-sm text-milk"
            >
              No pudimos cargar el catálogo. Probá recargar la página.
            </p>
          ) : products.data.items.length === 0 ? (
            <div className="text-milk">
              {category || search || onlyDiscounted ? (
                <EmptyState
                  title="No hay prendas con ese filtro"
                  description="Probá con otra categoría o buscá por otro nombre."
                />
              ) : (
                <EmptyState
                  title="Todavía no hay prendas en la tienda"
                  description="Estamos cargando la nueva temporada. Volvé en un rato."
                />
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-4">
              {products.data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

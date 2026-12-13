import { useBundles } from '@/features/catalog/catalog.api.js';
import { useCart } from '@/features/cart/cart.store.js';
import { Button, ButtonLink } from '@/shared/ui/Button.js';
import { EmptyState, ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { formatBs } from '@/shared/ui/money.js';

export function BundlesPage() {
  const { data, isPending, isError } = useBundles();
  const addBundle = useCart((state) => state.addBundle);

  if (isPending) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-12">
        <Spinner label="Cargando conjuntos" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-12">
        <ErrorNote message="No pudimos cargar los conjuntos. Probá recargar la página." />
      </div>
    );
  }

  if (data.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-12">
        <EmptyState
          title="Todavía no hay conjuntos armados"
          description="Cuando armemos combos con descuento los vas a ver acá."
          action={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-12 sm:py-16">
      <h1 className="type-title">Conjuntos con descuento</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa/70">
        Prendas que combinan y cuestan menos juntas que por separado.
      </p>

      <div className="mt-12 grid gap-12 sm:grid-cols-2">
        {data.items.map((bundle) => (
          <article key={bundle.id}>
            <div className="aspect-[5/4] bg-cocoa">
              {bundle.coverUrl ? (
                <img
                  src={bundle.coverUrl}
                  alt={bundle.name}
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>

            <h2 className="mt-4 text-xl font-semibold text-cocoa">{bundle.name}</h2>

            <ul className="mt-2 space-y-1 text-sm text-cocoa/65">
              {bundle.items.map((item) => (
                <li key={item.variantId}>
                  {item.quantity} × {item.productName} · {item.colorName} · Talla {item.sizeName}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-berry">{formatBs(bundle.priceCents)}</span>
              <span className="text-sm text-cocoa/45 line-through">
                {formatBs(bundle.baseTotalCents)}
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-berry">
              Ahorrás {formatBs(bundle.savingsCents)}
            </p>

            <Button
              tone="pink"
              className="mt-5"
              disabled={!bundle.isAvailable}
              onClick={() =>
                addBundle({
                  bundleId: bundle.id,
                  quantity: 1,
                  name: bundle.name,
                  imageUrl: bundle.coverUrl,
                  priceCents: bundle.priceCents,
                })
              }
            >
              {bundle.isAvailable ? 'Agregar el conjunto' : 'Sin stock completo'}
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}

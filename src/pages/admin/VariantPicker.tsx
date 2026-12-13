import { useMemo, useState } from 'react';
import { useAdminProducts } from '@/features/admin/admin.api.js';
import { formatBs } from '@/shared/ui/money.js';
import { inputClass } from './ui.js';

export interface PickedVariant {
  variantId: string;
  productName: string;
  colorName: string;
  sizeName: string;
  sku: string;
  priceCents: number;
  available: number;
}

/** Buscador de variantes. Lo usan los pedidos, las ventas y los conjuntos. */
export function VariantPicker({
  onPick,
  label = 'Buscar una prenda',
}: {
  onPick: (variant: PickedVariant) => void;
  label?: string;
}) {
  const [search, setSearch] = useState('');
  const { data } = useAdminProducts(search);

  const options = useMemo<PickedVariant[]>(() => {
    if (!data) return [];
    return data.items.flatMap((product) =>
      product.variants.map((variant) => ({
        variantId: variant.id,
        productName: product.name,
        colorName: variant.colorName,
        sizeName: variant.sizeName,
        sku: variant.sku,
        priceCents: variant.effectivePriceCents,
        available: variant.stock.available,
      })),
    );
  }, [data]);

  return (
    <div className="space-y-2">
      <input
        className={inputClass}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={label}
        aria-label={label}
      />

      {search ? (
        <ul className="max-h-60 divide-y divide-panel-line overflow-y-auto border border-panel-line bg-white">
          {options.length === 0 ? (
            <li className="px-3 py-3 text-sm text-panel-muted">
              No encontramos prendas con ese nombre.
            </li>
          ) : (
            options.map((option) => (
              <li key={option.variantId}>
                <button
                  type="button"
                  onClick={() => onPick(option)}
                  className="flex w-full items-center justify-between gap-4 px-3 py-2 text-left text-sm hover:bg-panel"
                >
                  <span>
                    {option.productName}
                    <span className="block text-xs text-panel-muted">
                      {option.colorName} · Talla {option.sizeName} · quedan {option.available}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold">{formatBs(option.priceCents)}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

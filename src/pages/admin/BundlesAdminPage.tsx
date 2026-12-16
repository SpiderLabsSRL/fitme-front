import { useState } from 'react';
import {
  useAdminBundles,
  useDeleteBundle,
  useSaveBundle,
} from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { Modal } from '@/shared/ui/Modal.js';
import { formatBs } from '@/shared/ui/money.js';
import { bsToCents, Cell, inputClass, Labeled, PageHeader, Row, Table, Tag } from './ui.js';
import { VariantPicker } from './VariantPicker.js';

interface DraftItem {
  variantId: string;
  quantity: number;
  label: string;
  priceCents: number;
}

export function BundlesAdminPage() {
  const bundles = useAdminBundles();
  const remove = useDeleteBundle();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Conjuntos"
        description="Dos o más prendas a precio cerrado. En la tienda se muestra cuánto se ahorra."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            Nuevo conjunto
          </Button>
        }
      />

      {remove.isError ? (
        <div className="mb-4">
          <ErrorNote
            message={
              remove.error instanceof ApiError
                ? remove.error.message
                : 'No pudimos borrar el conjunto.'
            }
          />
        </div>
      ) : null}

      {bundles.isPending ? (
        <Spinner label="Cargando conjuntos" />
      ) : (
        <Table head={['Conjunto', 'Prendas', 'Precio', 'Estado', '']}>
          {bundles.data?.items.map((bundle) => (
            <Row key={bundle.id}>
              <Cell>
                <span className="font-semibold">{bundle.name}</span>
              </Cell>
              <Cell>
                <ul className="text-xs text-panel-muted">
                  {bundle.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.variant.product.name} · {item.variant.color.name} ·{' '}
                      {item.variant.size.name}
                    </li>
                  ))}
                </ul>
              </Cell>
              <Cell align="right">{formatBs(bundle.priceCents)}</Cell>
              <Cell>
                {bundle.isActive ? <Tag tone="done">Activo</Tag> : <Tag tone="off">Apagado</Tag>}
              </Cell>
              <Cell align="right">
                <button
                  type="button"
                  className="text-xs font-semibold text-berry underline underline-offset-4"
                  onClick={() => remove.mutate(bundle.id)}
                >
                  Borrar
                </button>
              </Cell>
            </Row>
          ))}
        </Table>
      )}

      {creating ? <BundleForm onClose={() => setCreating(false)} /> : null}
    </>
  );
}

function BundleForm({ onClose }: { onClose: () => void }) {
  const save = useSaveBundle();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [items, setItems] = useState<DraftItem[]>([]);

  const baseTotal = items.reduce((total, item) => total + item.priceCents * item.quantity, 0);
  const savings = Math.max(0, baseTotal - bsToCents(price));

  return (
    <Modal open title="Nuevo conjunto" onClose={onClose} width="max-w-xl">
      <div className="space-y-4">
        <Labeled label="Nombre">
          <input
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Top + short"
          />
        </Labeled>

        {/* Un conjunto se define una vez y se vende muchas: una talla agotada hoy
            puede volver mañana, así que acá sí se puede elegir. */}
        <VariantPicker
          label="Agregar una prenda al conjunto"
          incluirAgotadas
          onPick={(variant) =>
            setItems((current) =>
              current.some((item) => item.variantId === variant.variantId)
                ? current
                : [
                    ...current,
                    {
                      variantId: variant.variantId,
                      quantity: 1,
                      label: `${variant.productName} · ${variant.colorName} · Talla ${variant.sizeName}`,
                      priceCents: variant.priceCents,
                    },
                  ],
            )
          }
        />

        {items.length > 0 ? (
          <ul className="divide-y divide-panel-line border border-panel-line">
            {items.map((item) => (
              <li key={item.variantId} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-sm">{item.label}</span>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(event) =>
                      setItems((current) =>
                        current.map((entry) =>
                          entry.variantId === item.variantId
                            ? { ...entry, quantity: Number(event.target.value) }
                            : entry,
                        ),
                      )
                    }
                    className={`${inputClass} w-16 text-center`}
                    aria-label={`Cantidad de ${item.label}`}
                  />
                  <button
                    type="button"
                    className="text-xs text-berry underline underline-offset-4"
                    onClick={() =>
                      setItems((current) =>
                        current.filter((entry) => entry.variantId !== item.variantId),
                      )
                    }
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <Labeled
          label="Precio del conjunto en Bs"
          hint={`Por separado cuestan ${formatBs(baseTotal)}.`}
        >
          <input
            className={inputClass}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            inputMode="decimal"
          />
        </Labeled>

        {savings > 0 ? (
          <p className="text-sm font-semibold text-berry">
            El cliente se ahorra {formatBs(savings)}.
          </p>
        ) : null}

        {save.isError ? (
          <ErrorNote
            message={
              save.error instanceof ApiError ? save.error.message : 'No pudimos crear el conjunto.'
            }
          />
        ) : null}

        <Button
          full
          disabled={items.length < 2 || !price || !name || save.isPending}
          onClick={async () => {
            await save.mutateAsync({
              name,
              priceCents: bsToCents(price),
              items: items.map((item) => ({
                variantId: item.variantId,
                quantity: item.quantity,
              })),
            });
            onClose();
          }}
        >
          Crear conjunto
        </Button>
      </div>
    </Modal>
  );
}

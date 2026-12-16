import { useMemo, useState } from 'react';
import {
  useAdminCategories,
  useAdminProducts,
  useDeleteDiscount,
  useDiscounts,
  useSaveDiscount,
  useSetDiscountActive,
} from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { Modal } from '@/shared/ui/Modal.js';
import { formatBs, formatDate } from '@/shared/ui/money.js';
import type { Discount } from '@/shared/api/types.js';
import { bsToCents, Cell, inputClass, Labeled, PageHeader, Row, Table, Tag } from './ui.js';

const TYPE_LABEL = {
  PERCENT: 'Porcentaje',
  FIXED_AMOUNT: 'Monto fijo',
  FIXED_PRICE: 'Precio fijo',
} as const;

export function DiscountsPage() {
  const discounts = useDiscounts();
  const toggle = useSetDiscountActive();
  const remove = useDeleteDiscount();
  const [editing, setEditing] = useState<Discount | 'new' | null>(null);

  return (
    <>
      <PageHeader
        title="Descuentos"
        description="El más específico gana: variante antes que prenda, prenda antes que categoría. No se acumulan."
        action={
          <Button size="sm" onClick={() => setEditing('new')}>
            Nuevo descuento
          </Button>
        }
      />

      {discounts.isPending ? (
        <Spinner label="Cargando descuentos" />
      ) : (
        <Table head={['Nombre', 'Tipo', 'Valor', 'Alcance', 'Vigencia', 'Estado', '']}>
          {discounts.data?.items.map((discount) => (
            <Row key={discount.id}>
              <Cell>
                <span className="font-semibold">{discount.name}</span>
              </Cell>
              <Cell>{TYPE_LABEL[discount.type]}</Cell>
              <Cell align="right">
                {discount.type === 'PERCENT' ? `${discount.value} %` : formatBs(discount.value)}
              </Cell>
              <Cell>
                <span className="text-xs text-panel-muted">
                  {describeTargets(discount)}
                </span>
              </Cell>
              <Cell>
                <span className="text-xs text-panel-muted">{describeWindow(discount)}</span>
              </Cell>
              <Cell>
                {discount.isActive ? <Tag tone="done">Activo</Tag> : <Tag tone="off">Apagado</Tag>}
              </Cell>
              <Cell align="right">
                <div className="flex justify-end gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    className="underline underline-offset-4"
                    onClick={() => setEditing(discount)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="underline underline-offset-4"
                    onClick={() => toggle.mutate({ id: discount.id, isActive: !discount.isActive })}
                  >
                    {discount.isActive ? 'Apagar' : 'Encender'}
                  </button>
                  <button
                    type="button"
                    className="text-berry underline underline-offset-4"
                    onClick={() => remove.mutate(discount.id)}
                  >
                    Borrar
                  </button>
                </div>
              </Cell>
            </Row>
          ))}
        </Table>
      )}

      {editing ? (
        <DiscountForm
          discount={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}

function describeTargets(discount: Discount): string {
  const parts = discount.targets.map((target) => {
    if (target.scope === 'CATEGORY') return `Categoría ${target.category?.name ?? ''}`;
    if (target.scope === 'PRODUCT') return target.product?.name ?? 'Prenda';
    const variant = target.variant;
    return variant
      ? `${variant.product.name} ${variant.color.name} ${variant.size.name}`
      : 'Variante';
  });
  if (parts.length <= 2) return parts.join(' · ');
  return `${parts.slice(0, 2).join(' · ')} y ${parts.length - 2} más`;
}

function describeWindow(discount: Discount): string {
  if (discount.endMode === 'STOCK_OUT') return 'Hasta agotar stock';
  if (discount.endMode === 'DATE' && discount.endsAt) {
    return `Hasta el ${formatDate(discount.endsAt)}`;
  }
  return 'Sin fecha de fin';
}

function DiscountForm({ discount, onClose }: { discount: Discount | null; onClose: () => void }) {
  const save = useSaveDiscount(discount?.id);
  const categories = useAdminCategories();
  const products = useAdminProducts();

  const [name, setName] = useState(discount?.name ?? '');
  const [type, setType] = useState(discount?.type ?? 'PERCENT');
  const [value, setValue] = useState(
    discount ? (discount.type === 'PERCENT' ? String(discount.value) : String(discount.value / 100)) : '',
  );
  const [endMode, setEndMode] = useState(discount?.endMode ?? 'NONE');
  const [endsAt, setEndsAt] = useState(discount?.endsAt?.slice(0, 10) ?? '');
  const [scope, setScope] = useState<'CATEGORY' | 'PRODUCT'>('PRODUCT');
  const [picked, setPicked] = useState<Set<string>>(
    new Set(
      discount?.targets
        .map((target) => target.productId ?? target.categoryId ?? target.variantId)
        .filter((id): id is string => Boolean(id)) ?? [],
    ),
  );

  /**
   * Una categoría oculta no se muestra en la tienda, así que un descuento
   * colgado de ahí no rebaja nada y parece un descuento que no funciona. Se
   * ofrecen sólo las que están a la vista, salvo que este descuento ya apunte
   * a una oculta: esa queda marcada, para no sacársela por detrás al guardar.
   */
  const options = useMemo(() => {
    if (scope === 'CATEGORY') {
      return (categories.data?.items ?? [])
        .filter((item) => item.isVisible !== false || picked.has(item.id))
        .map((item) => ({
          id: item.id,
          label: item.isVisible === false ? `${item.name} (oculta)` : item.name,
        }));
    }
    return (products.data?.items ?? []).map((item) => ({ id: item.id, label: item.name }));
  }, [scope, categories.data, products.data, picked]);

  const toggle = (id: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Modal
      open
      title={discount ? 'Editar descuento' : 'Nuevo descuento'}
      onClose={onClose}
      width="max-w-xl"
    >
      <div className="space-y-4">
        <Labeled label="Nombre">
          <input
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Promo lanzamiento"
          />
        </Labeled>

        <div className="grid grid-cols-2 gap-3">
          <Labeled label="Tipo">
            <select
              className={inputClass}
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
            >
              <option value="PERCENT">Porcentaje</option>
              <option value="FIXED_AMOUNT">Bajar un monto</option>
              <option value="FIXED_PRICE">Dejar en un precio</option>
            </select>
          </Labeled>
          <Labeled label={type === 'PERCENT' ? 'Porcentaje' : 'Monto en Bs'}>
            <input
              className={inputClass}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              inputMode="decimal"
            />
          </Labeled>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Labeled label="Hasta cuándo">
            <select
              className={inputClass}
              value={endMode}
              onChange={(event) => setEndMode(event.target.value as typeof endMode)}
            >
              <option value="NONE">Hasta que lo apague</option>
              <option value="DATE">Hasta una fecha</option>
              <option value="STOCK_OUT">Hasta agotar stock</option>
            </select>
          </Labeled>
          {endMode === 'DATE' ? (
            <Labeled label="Fecha de fin">
              <input
                className={inputClass}
                type="date"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
              />
            </Labeled>
          ) : null}
        </div>

        <div>
          <div className="mb-2 flex gap-2 text-xs font-semibold">
            <button
              type="button"
              className={`px-3 py-1 ${scope === 'PRODUCT' ? 'bg-panel-ink text-white' : 'border border-panel-line'}`}
              onClick={() => setScope('PRODUCT')}
            >
              Por prenda
            </button>
            <button
              type="button"
              className={`px-3 py-1 ${scope === 'CATEGORY' ? 'bg-panel-ink text-white' : 'border border-panel-line'}`}
              onClick={() => setScope('CATEGORY')}
            >
              Por categoría
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto border border-panel-line p-2">
            {options.length === 0 ? (
              <p className="py-1 text-sm text-panel-muted">
                {scope === 'CATEGORY'
                  ? 'No hay categorías a la vista en la tienda.'
                  : 'Todavía no hay prendas cargadas.'}
              </p>
            ) : null}
            {options.map((option) => (
              <label key={option.id} className="flex items-center gap-2 py-1 text-sm">
                <input
                  type="checkbox"
                  checked={picked.has(option.id)}
                  onChange={() => toggle(option.id)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        {save.isError ? (
          <ErrorNote
            message={
              save.error instanceof ApiError ? save.error.message : 'No pudimos guardar el descuento.'
            }
          />
        ) : null}

        <Button
          full
          disabled={!name || picked.size === 0 || save.isPending}
          onClick={async () => {
            await save.mutateAsync({
              name,
              type,
              value: type === 'PERCENT' ? Number(value) : bsToCents(value),
              endMode,
              endsAt: endMode === 'DATE' && endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null,
              targets: [...picked].map((id) => ({ scope, id })),
            });
            onClose();
          }}
        >
          {save.isPending ? 'Guardando…' : 'Guardar descuento'}
        </Button>
      </div>
    </Modal>
  );
}

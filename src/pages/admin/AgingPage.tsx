import { useState } from 'react';
import { useAging, useDiscountAging } from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { EmptyState, ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { formatDate } from '@/shared/ui/money.js';
import { Card, Cell, inputClass, Labeled, PageHeader, Row, Table } from './ui.js';

/**
 * Nada cambia de precio solo. Acá el administrador fija el umbral, mira lo
 * que lleva tiempo parado, elige qué liquidar y con cuánto descuento.
 */
export function AgingPage() {
  const [days, setDays] = useState(90);
  const [percent, setPercent] = useState('20');
  const [name, setName] = useState('Liquidación de temporada');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const aging = useAging(days);
  const createDiscount = useDiscountAging();
  const [done, setDone] = useState(false);

  const toggle = (variantId: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(variantId)) next.delete(variantId);
      else next.add(variantId);
      return next;
    });

  return (
    <>
      <PageHeader
        title="Stock antiguo"
        description="Prendas que llevan tiempo sin venderse. Elegí cuáles liquidar y con cuánto."
      />

      <Card className="mb-5">
        <div className="grid gap-4 sm:grid-cols-4">
          <Labeled label="Parado hace más de (días)">
            <input
              className={inputClass}
              type="number"
              min={1}
              value={days}
              onChange={(event) => setDays(Number(event.target.value) || 1)}
            />
          </Labeled>
          <Labeled label="Nombre del descuento">
            <input
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Labeled>
          <Labeled label="Porcentaje">
            <input
              className={inputClass}
              type="number"
              min={1}
              max={100}
              value={percent}
              onChange={(event) => setPercent(event.target.value)}
            />
          </Labeled>
          <div className="flex items-end">
            <Button
              full
              disabled={selected.size === 0 || createDiscount.isPending}
              onClick={async () => {
                await createDiscount.mutateAsync({
                  name,
                  percent: Number(percent),
                  variantIds: [...selected],
                });
                setSelected(new Set());
                setDone(true);
              }}
            >
              Aplicar a {selected.size} seleccionadas
            </Button>
          </div>
        </div>

        {createDiscount.isError ? (
          <div className="mt-4">
            <ErrorNote
              message={
                createDiscount.error instanceof ApiError
                  ? createDiscount.error.message
                  : 'No pudimos crear el descuento.'
              }
            />
          </div>
        ) : null}

        {done ? (
          <p className="mt-4 border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            Descuento creado. Podés editarlo o apagarlo desde Descuentos.
          </p>
        ) : null}
      </Card>

      {aging.isPending ? (
        <Spinner label="Revisando lotes" />
      ) : aging.data && aging.data.items.length === 0 ? (
        <EmptyState
          title="Nada lleva tanto tiempo parado"
          description={`Ningún lote pasa los ${days} días con stock disponible. Bajá el umbral si querés mirar más atrás.`}
        />
      ) : (
        <Table head={['', 'Prenda', 'Color', 'Talla', 'Ingresó', 'Días', 'Disponibles']}>
          {aging.data?.items.map((batch) => (
            <Row key={batch.batchId}>
              <Cell>
                <input
                  type="checkbox"
                  checked={selected.has(batch.variantId)}
                  onChange={() => toggle(batch.variantId)}
                  aria-label={`Seleccionar ${batch.productName} ${batch.colorName} ${batch.sizeName}`}
                />
              </Cell>
              <Cell>{batch.productName}</Cell>
              <Cell>{batch.colorName}</Cell>
              <Cell>{batch.sizeName}</Cell>
              <Cell>{formatDate(batch.receivedAt)}</Cell>
              <Cell align="right">
                <strong>{batch.daysInStock}</strong>
              </Cell>
              <Cell align="right">{batch.availableFromBatch}</Cell>
            </Row>
          ))}
        </Table>
      )}
    </>
  );
}

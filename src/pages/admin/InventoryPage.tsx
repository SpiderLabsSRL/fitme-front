import { useState } from 'react';
import {
  useAdjustStock,
  useAdminProducts,
  useReceiveBatch,
} from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { Modal } from '@/shared/ui/Modal.js';
import { bsToCents, Cell, inputClass, Labeled, PageHeader, Row, Table } from './ui.js';

export function InventoryPage() {
  const [search, setSearch] = useState('');
  const products = useAdminProducts(search);
  const [batchFor, setBatchFor] = useState<{ id: string; label: string } | null>(null);
  const [adjustFor, setAdjustFor] = useState<{ id: string; label: string } | null>(null);

  return (
    <>
      <PageHeader
        title="Inventario"
        description="El stock entra por lotes. La fecha del lote es la que define su antigüedad."
      />

      <input
        className={`${inputClass} mb-4 max-w-xs`}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar una prenda"
      />

      {products.isPending ? (
        <Spinner label="Cargando inventario" />
      ) : (
        <div className="space-y-6">
          {products.data?.items.map((product) => (
            <section key={product.id}>
              <h2 className="mb-2 text-sm font-semibold text-panel-ink">{product.name}</h2>
              <Table head={['Color', 'Talla', 'SKU', 'Físico', 'Reservado', 'Disponible', '']}>
                {product.variants.map((variant) => (
                  <Row key={variant.id}>
                    <Cell>
                      <span className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        {variant.colorName}
                      </span>
                    </Cell>
                    <Cell>{variant.sizeName}</Cell>
                    <Cell>
                      <span className="text-xs text-panel-muted">{variant.sku}</span>
                    </Cell>
                    <Cell align="right">{variant.stock.onHand}</Cell>
                    <Cell align="right">{variant.stock.reserved}</Cell>
                    <Cell align="right">
                      <strong>{variant.stock.available}</strong>
                    </Cell>
                    <Cell align="right">
                      <div className="flex justify-end gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() =>
                            setBatchFor({
                              id: variant.id,
                              label: `${product.name} · ${variant.colorName} · ${variant.sizeName}`,
                            })
                          }
                        >
                          Cargar lote
                        </button>
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() =>
                            setAdjustFor({
                              id: variant.id,
                              label: `${product.name} · ${variant.colorName} · ${variant.sizeName}`,
                            })
                          }
                        >
                          Ajustar
                        </button>
                      </div>
                    </Cell>
                  </Row>
                ))}
              </Table>
            </section>
          ))}
        </div>
      )}

      {batchFor ? <BatchModal variant={batchFor} onClose={() => setBatchFor(null)} /> : null}
      {adjustFor ? <AdjustModal variant={adjustFor} onClose={() => setAdjustFor(null)} /> : null}
    </>
  );
}

function BatchModal({
  variant,
  onClose,
}: {
  variant: { id: string; label: string };
  onClose: () => void;
}) {
  const receive = useReceiveBatch();
  const [quantity, setQuantity] = useState('');
  const [receivedAt, setReceivedAt] = useState(new Date().toISOString().slice(0, 10));
  const [cost, setCost] = useState('');
  const [note, setNote] = useState('');

  return (
    <Modal open title="Cargar un lote" onClose={onClose}>
      <p className="mb-4 text-sm text-panel-muted">{variant.label}</p>

      <div className="space-y-4">
        <Labeled label="Cantidad que entró">
          <input
            className={inputClass}
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </Labeled>
        <Labeled label="Fecha de ingreso" hint="Define desde cuándo cuenta la antigüedad.">
          <input
            className={inputClass}
            type="date"
            value={receivedAt}
            onChange={(event) => setReceivedAt(event.target.value)}
          />
        </Labeled>
        <Labeled label="Costo por unidad en Bs">
          <input
            className={inputClass}
            value={cost}
            onChange={(event) => setCost(event.target.value)}
            inputMode="decimal"
          />
        </Labeled>
        <Labeled label="Nota">
          <input
            className={inputClass}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Proveedor, factura, lo que sirva"
          />
        </Labeled>
      </div>

      {receive.isError ? (
        <div className="mt-4">
          <ErrorNote
            message={
              receive.error instanceof ApiError
                ? receive.error.message
                : 'No pudimos cargar el lote.'
            }
          />
        </div>
      ) : null}

      <Button
        className="mt-5"
        full
        disabled={!quantity || receive.isPending}
        onClick={async () => {
          await receive.mutateAsync({
            variantId: variant.id,
            quantity: Number(quantity),
            receivedAt: new Date(`${receivedAt}T12:00:00`).toISOString(),
            unitCostCents: cost ? bsToCents(cost) : null,
            note,
          });
          onClose();
        }}
      >
        Cargar el lote
      </Button>
    </Modal>
  );
}

function AdjustModal({
  variant,
  onClose,
}: {
  variant: { id: string; label: string };
  onClose: () => void;
}) {
  const adjust = useAdjustStock();
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');

  return (
    <Modal open title="Ajustar el inventario" onClose={onClose}>
      <p className="mb-4 text-sm text-panel-muted">{variant.label}</p>

      <div className="space-y-4">
        <Labeled
          label="Diferencia"
          hint="Negativo para descontar (rotura, pérdida), positivo para sumar."
        >
          <input
            className={inputClass}
            type="number"
            value={delta}
            onChange={(event) => setDelta(event.target.value)}
            placeholder="-2"
          />
        </Labeled>
        <Labeled label="Motivo">
          <input
            className={inputClass}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Conteo físico de diciembre"
          />
        </Labeled>
      </div>

      {adjust.isError ? (
        <div className="mt-4">
          <ErrorNote
            message={
              adjust.error instanceof ApiError ? adjust.error.message : 'No pudimos ajustar el stock.'
            }
          />
        </div>
      ) : null}

      <Button
        className="mt-5"
        full
        disabled={!delta || reason.trim().length < 3 || adjust.isPending}
        onClick={async () => {
          await adjust.mutateAsync({
            variantId: variant.id,
            delta: Number(delta),
            reason,
          });
          onClose();
        }}
      >
        Guardar el ajuste
      </Button>
    </Modal>
  );
}

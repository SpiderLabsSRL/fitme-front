import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useAdminOrder,
  useAdminOrders,
  useCancelOrder,
  useCompleteOrder,
} from '@/features/admin/admin.api.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { formatBs, formatDateTime } from '@/shared/ui/money.js';
import { Modal } from '@/shared/ui/Modal.js';
import { ApiError } from '@/shared/api/client.js';
import type { OrderStatus } from '@/shared/api/types.js';
import { Cell, inputClass, Labeled, PageHeader, Row, Table, Tag } from './ui.js';
import { OrderEditor } from './OrderEditor.js';

const STATUS_TAG: Record<OrderStatus, { tone: 'pending' | 'done' | 'off'; label: string }> = {
  PENDING: { tone: 'pending', label: 'Esperando' },
  COMPLETED: { tone: 'done', label: 'Vendido' },
  CANCELLED: { tone: 'off', label: 'Cancelado' },
};

const CANCEL_REASONS = [
  { value: 'NO_SHOW', label: 'No se concretó' },
  { value: 'CUSTOMER', label: 'El cliente se arrepintió' },
  { value: 'OTHER', label: 'Otro motivo' },
];

export function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const code = params.get('code') ?? '';
  const status = params.get('status') ?? '';
  const phone = params.get('phone') ?? '';

  const orders = useAdminOrders({ code, status, phone });
  const [openCode, setOpenCode] = useState<string | null>(code || null);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Pedidos" description="Confirmá las ventas que se concretaron." />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Labeled label="Código">
          <input
            className={inputClass}
            value={code}
            onChange={(event) => setParam('code', event.target.value.toUpperCase())}
            placeholder="FIT-"
          />
        </Labeled>
        <Labeled label="Teléfono">
          <input
            className={inputClass}
            value={phone}
            onChange={(event) => setParam('phone', event.target.value)}
            placeholder="70012345"
          />
        </Labeled>
        <Labeled label="Estado">
          <select
            className={inputClass}
            value={status}
            onChange={(event) => setParam('status', event.target.value)}
          >
            <option value="">Todos</option>
            <option value="PENDING">Esperando</option>
            <option value="COMPLETED">Vendidos</option>
            <option value="CANCELLED">Cancelados</option>
          </select>
        </Labeled>
      </div>

      {orders.isPending ? (
        <Spinner label="Cargando pedidos" />
      ) : (
        <Table head={['Código', 'Cliente', 'Origen', 'Total', 'Estado', 'Fecha', '']}>
          {orders.data?.items.map((order) => (
            <Row key={order.id}>
              <Cell>
                <span className="font-semibold">{order.code}</span>
              </Cell>
              <Cell>
                {order.contactName || <span className="text-panel-muted">Sin nombre</span>}
                <span className="block text-xs text-panel-muted">
                  {order.contactPhone || 'Sin teléfono'}
                </span>
              </Cell>
              <Cell>{order.channel === 'WEB' ? 'Página' : 'A mano'}</Cell>
              <Cell align="right">{formatBs(order.totalCents)}</Cell>
              <Cell>
                <Tag tone={STATUS_TAG[order.status].tone}>{STATUS_TAG[order.status].label}</Tag>
              </Cell>
              <Cell>{formatDateTime(order.createdAt)}</Cell>
              <Cell align="right">
                <button
                  type="button"
                  className="text-xs font-semibold underline underline-offset-4"
                  onClick={() => setOpenCode(order.code)}
                >
                  Ver
                </button>
              </Cell>
            </Row>
          ))}
        </Table>
      )}

      {openCode ? <OrderDetail code={openCode} onClose={() => setOpenCode(null)} /> : null}
    </>
  );
}

function OrderDetail({ code, onClose }: { code: string; onClose: () => void }) {
  const { data: order, isPending } = useAdminOrder(code);
  const complete = useCompleteOrder();
  const cancel = useCancelOrder();
  const [reason, setReason] = useState('NO_SHOW');
  const [editing, setEditing] = useState(false);

  const error = complete.error ?? cancel.error;

  return (
    <Modal open title={`Pedido ${code}`} onClose={onClose} width="max-w-2xl">
      {isPending || !order ? (
        <Spinner />
      ) : (
        <div className="space-y-5 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Cliente" value={order.contactName || 'Sin nombre'} />
            <Field label="Teléfono" value={order.contactPhone || 'Sin teléfono'} />
            <Field label="Entrega" value={order.fulfillment} />
            <Field label="Estado" value={STATUS_TAG[order.status].label} />
            {order.city ? <Field label="Departamento" value={order.city} /> : null}
            {order.address ? <Field label="Dirección" value={order.address} /> : null}
            {order.reservedUntil ? (
              <Field label="Reservado hasta" value={formatDateTime(order.reservedUntil)} />
            ) : null}
          </div>

          {order.note ? (
            <p className="bg-panel px-3 py-2 text-panel-muted">{order.note}</p>
          ) : null}

          {editing ? (
            <OrderEditor order={order} onDone={() => setEditing(false)} />
          ) : (
            <>
              <ul className="divide-y divide-panel-line">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 py-2">
                    <span>
                      {item.quantity} × {item.productName}
                      <span className="block text-xs text-panel-muted">
                        {item.colorName} · Talla {item.sizeName} · {item.sku}
                        {item.discountLabel ? ` · ${item.discountLabel}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold">{formatBs(item.lineTotalCents)}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1 border-t border-panel-line pt-3">
                <SummaryRow label="Subtotal" value={formatBs(order.subtotalCents)} />
                {order.catalogDiscountCents > 0 ? (
                  <SummaryRow
                    label="Descuentos"
                    value={`-${formatBs(order.catalogDiscountCents)}`}
                  />
                ) : null}
                {order.couponDiscountCents > 0 ? (
                  <SummaryRow label="Cupón" value={`-${formatBs(order.couponDiscountCents)}`} />
                ) : null}
                {order.manualDiscountCents > 0 ? (
                  <SummaryRow
                    label="Descuento manual"
                    value={`-${formatBs(order.manualDiscountCents)}`}
                  />
                ) : null}
                <div className="flex justify-between pt-1 text-base font-bold">
                  <span>Total</span>
                  <span>{formatBs(order.totalCents)}</span>
                </div>
              </div>
            </>
          )}

          {error ? (
            <ErrorNote
              message={error instanceof ApiError ? error.message : 'No pudimos completar la acción.'}
            />
          ) : null}

          {order.status === 'PENDING' ? (
            <div className="space-y-3 border-t border-panel-line pt-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={complete.isPending}
                  onClick={async () => {
                    await complete.mutateAsync(order.id);
                    onClose();
                  }}
                >
                  La venta se concretó
                </Button>
                <Button size="sm" tone="ghost" onClick={() => setEditing((value) => !value)}>
                  {editing ? 'Dejar de editar' : 'Modificar el pedido'}
                </Button>
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <Labeled label="Motivo de la cancelación">
                  <select
                    className={inputClass}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  >
                    {CANCEL_REASONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </Labeled>
                <Button
                  size="sm"
                  tone="danger"
                  disabled={cancel.isPending}
                  onClick={async () => {
                    await cancel.mutateAsync({ id: order.id, reason });
                    onClose();
                  }}
                >
                  Cancelar y liberar stock
                </Button>
              </div>
            </div>
          ) : null}

          {order.whatsappUrl ? (
            <a
              href={order.whatsappUrl}
              target="_blank"
              rel="noopener"
              className="inline-block text-xs font-semibold underline underline-offset-4"
            >
              Abrir WhatsApp con el detalle
            </a>
          ) : null}
        </div>
      )}
    </Modal>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-panel-muted">{label}</p>
      <p className="font-medium text-panel-ink">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-panel-muted">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

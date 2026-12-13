import { Link } from 'react-router-dom';
import { useAdminOrders, useAging } from '@/features/admin/admin.api.js';
import { formatBs, formatDateTime } from '@/shared/ui/money.js';
import { Cell, PageHeader, Row, Stat, Table, Tag } from './ui.js';

export function DashboardPage() {
  const pending = useAdminOrders({ status: 'PENDING' });
  const completed = useAdminOrders({ status: 'COMPLETED' });
  const aging = useAging(null);

  const pendingTotal = (pending.data?.items ?? []).reduce(
    (total, order) => total + order.totalCents,
    0,
  );

  return (
    <>
      <PageHeader
        title="Resumen"
        description="Lo que hay que atender hoy."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Pedidos esperando"
          value={String(pending.data?.total ?? 0)}
          hint={`${formatBs(pendingTotal)} reservados`}
        />
        <Stat label="Ventas registradas" value={String(completed.data?.total ?? 0)} />
        <Stat
          label="Lotes parados"
          value={String(aging.data?.items.length ?? 0)}
          hint={`Más de ${aging.data?.thresholdDays ?? 90} días`}
        />
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold text-panel-ink">Pedidos pendientes</h2>

      {pending.data && pending.data.items.length > 0 ? (
        <Table head={['Código', 'Cliente', 'Prendas', 'Total', 'Reservado hasta', '']}>
          {pending.data.items.map((order) => (
            <Row key={order.id}>
              <Cell>
                <span className="font-semibold text-panel-ink">{order.code}</span>
              </Cell>
              <Cell>
                {order.contactName || <span className="text-panel-muted">Sin nombre</span>}
                <span className="block text-xs text-panel-muted">
                  {order.contactPhone || 'Sin teléfono'}
                </span>
              </Cell>
              <Cell>{order.items.reduce((total, item) => total + item.quantity, 0)}</Cell>
              <Cell align="right">{formatBs(order.totalCents)}</Cell>
              <Cell>
                {order.reservedUntil ? (
                  <Tag tone={new Date(order.reservedUntil) < new Date() ? 'alert' : 'pending'}>
                    {formatDateTime(order.reservedUntil)}
                  </Tag>
                ) : (
                  '—'
                )}
              </Cell>
              <Cell align="right">
                <Link
                  to={`/admin/pedidos?code=${order.code}`}
                  className="text-xs font-semibold underline underline-offset-4"
                >
                  Abrir
                </Link>
              </Cell>
            </Row>
          ))}
        </Table>
      ) : (
        <p className="border border-panel-line bg-white px-4 py-6 text-sm text-panel-muted">
          No hay pedidos esperando respuesta.
        </p>
      )}
    </>
  );
}

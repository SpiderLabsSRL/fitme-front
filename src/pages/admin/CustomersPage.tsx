import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCustomers } from '@/features/admin/admin.api.js';
import { EmptyState, Spinner } from '@/shared/ui/Feedback.js';
import { formatBs, formatDate } from '@/shared/ui/money.js';
import { Cell, inputClass, Labeled, PageHeader, Row, Table } from './ui.js';

/**
 * El cliente es su teléfono. Filtrando por cantidad de compras sale la lista
 * de a quién le toca un descuento.
 */
export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [minOrders, setMinOrders] = useState(0);
  const customers = useCustomers(search, minOrders);

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Contamos las compras por número de teléfono."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Labeled label="Buscar">
          <input
            className={inputClass}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nombre o teléfono"
          />
        </Labeled>
        <Labeled label="Con al menos (compras)">
          <input
            className={inputClass}
            type="number"
            min={0}
            value={minOrders}
            onChange={(event) => setMinOrders(Number(event.target.value) || 0)}
          />
        </Labeled>
      </div>

      {customers.isPending ? (
        <Spinner label="Cargando clientes" />
      ) : customers.data && customers.data.items.length === 0 ? (
        <EmptyState
          title="Todavía no hay clientes con ese filtro"
          description="Cuando se registren pedidos con teléfono vas a verlos acá."
        />
      ) : (
        <Table
          head={['Cliente', 'Teléfono', 'Compras', 'Pendientes', 'Gastado', 'Ticket', 'Última', '']}
        >
          {customers.data?.items.map((customer) => (
            <Row key={customer.id}>
              <Cell>{customer.name || <span className="text-panel-muted">Sin nombre</span>}</Cell>
              <Cell>{customer.phone}</Cell>
              <Cell align="right">
                <strong>{customer.completedOrders}</strong>
              </Cell>
              <Cell align="right">{customer.pendingOrders}</Cell>
              <Cell align="right">{formatBs(customer.totalSpentCents)}</Cell>
              <Cell align="right">{formatBs(customer.averageTicketCents)}</Cell>
              <Cell>{customer.lastPurchaseAt ? formatDate(customer.lastPurchaseAt) : '—'}</Cell>
              <Cell align="right">
                <Link
                  to={`/admin/pedidos?phone=${customer.phone}`}
                  className="text-xs font-semibold underline underline-offset-4"
                >
                  Ver pedidos
                </Link>
              </Cell>
            </Row>
          ))}
        </Table>
      )}
    </>
  );
}

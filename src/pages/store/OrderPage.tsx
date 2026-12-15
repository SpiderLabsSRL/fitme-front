import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTrackedOrder } from '@/features/catalog/catalog.api.js';
import { Button, ButtonLink } from '@/shared/ui/Button.js';
import { useTema } from '@/themes/context.js';
import { formatBs, formatDateTime } from '@/shared/ui/money.js';
import type { OrderStatus } from '@/shared/api/types.js';

const STATUS: Record<OrderStatus, { label: string; detail: string }> = {
  PENDING: {
    label: 'Pedido reservado',
    detail: 'Tus prendas están apartadas. Te escribimos para coordinar el pago y la entrega.',
  },
  COMPLETED: {
    label: 'Pedido entregado',
    detail: 'Gracias por tu compra. Cualquier cosa, escribinos por WhatsApp.',
  },
  CANCELLED: {
    label: 'Pedido cancelado',
    detail: 'Este pedido ya no está activo. Podés armar uno nuevo cuando quieras.',
  },
};

export function OrderPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const { data: order, isPending, isError } = useTrackedOrder(code ?? '');
  const { Estado } = useTema();

  if (!code) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 sm:px-12">
        <h1 className="type-title">Seguí tu pedido</h1>
        <p className="mt-3 text-sm text-cocoa/70">
          Escribí el código que te dimos al hacer el pedido.
        </p>
        <form
          className="mt-8 flex gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim()) navigate(`/pedido/${draft.trim().toUpperCase()}`);
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="FIT-7K2M9"
            aria-label="Código de pedido"
            className="flex-1 border-0 border-b-2 border-cocoa/25 bg-transparent py-2 uppercase text-cocoa placeholder:text-cocoa/30 focus:border-berry focus:outline-none"
          />
          <Button type="submit">Buscar</Button>
        </form>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 sm:px-12">
        <Estado tono="cargando" titulo="Buscando tu pedido" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 sm:px-12">
        <Estado
          tono="vacio"
          titulo="No encontramos ese pedido"
          detalle="Revisá el código; son cinco caracteres después de FIT-."
          accion={<ButtonLink to="/pedido">Probar otro código</ButtonLink>}
        />
      </div>
    );
  }

  const status = STATUS[order.status];

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:px-12 sm:py-16">
      <p className="type-service text-cocoa/50">Pedido</p>
      <h1 className="type-display mt-2 text-pink-deep">{order.code}</h1>

      <div className="mt-8 bg-milk p-6">
        <p className="font-semibold text-cocoa">{status.label}</p>
        <p className="mt-2 text-sm leading-relaxed text-cocoa/70">{status.detail}</p>
        {order.status === 'PENDING' && order.reservedUntil ? (
          <p className="mt-3 text-xs font-semibold text-berry">
            Reservado hasta el {formatDateTime(order.reservedUntil)}
          </p>
        ) : null}
      </div>

      <ul className="mt-8 divide-y divide-cocoa/10">
        {order.items.map((item, index) => (
          <li key={index} className="flex justify-between gap-4 py-4 text-sm">
            <span className="text-cocoa/80">
              {item.quantity} × {item.productName}
              <span className="block text-xs text-cocoa/50">
                {item.colorName} · Talla {item.sizeName}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-cocoa">
              {formatBs(item.lineTotalCents)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-2 border-t border-cocoa/15 pt-4 text-sm">
        <div className="flex justify-between text-cocoa/65">
          <span>Subtotal</span>
          <span>{formatBs(order.subtotalCents)}</span>
        </div>
        {order.savingsCents > 0 ? (
          <div className="flex justify-between font-semibold text-berry">
            <span>Ahorro</span>
            <span>-{formatBs(order.savingsCents)}</span>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between pt-1">
          <span className="font-semibold text-cocoa">Total</span>
          <span className="text-2xl font-bold text-cocoa">{formatBs(order.totalCents)}</span>
        </div>
      </div>

      {order.whatsappUrl && order.status === 'PENDING' ? (
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener"
          className="mt-8 inline-flex w-full items-center justify-center bg-pink px-6 py-3 text-sm font-semibold text-cocoa hover:bg-pink-deep"
        >
          Escribirnos por WhatsApp
        </a>
      ) : null}
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/features/cart/cart.store.js';
import { usePlaceOrder, useQuote, type CheckoutContact } from '@/features/checkout/checkout.api.js';
import { DEPARTMENTS, FULFILLMENT_OPTIONS, optionFor } from '@/features/checkout/fulfillment.js';
import { Button, ButtonLink } from '@/shared/ui/Button.js';
import { SelectField, TextAreaField, TextField } from '@/shared/ui/Field.js';
import { useTema } from '@/themes/context.js';
import { formatBs } from '@/shared/ui/money.js';
import { ApiError } from '@/shared/api/client.js';

const EMPTY: CheckoutContact = {
  name: '',
  phone: '',
  fulfillment: 'PICKUP',
  city: '',
  address: '',
  note: '',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, couponCode, clear } = useCart();
  const [contact, setContact] = useState<CheckoutContact>(EMPTY);
  const quote = useQuote(lines, couponCode, contact.phone);
  const placeOrder = usePlaceOrder();

  const option = optionFor(contact.fulfillment);
  const { Estado } = useTema();

  if (lines.length === 0 && !placeOrder.isSuccess) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-12">
        <Estado
          tono="vacio"
          titulo="Tu carrito está vacío"
          detalle="Agregá prendas antes de hacer el pedido."
          accion={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
        />
      </div>
    );
  }

  const set = <K extends keyof CheckoutContact>(key: K, value: CheckoutContact[K]) =>
    setContact((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const order = await placeOrder.mutateAsync({ lines, couponCode, ...contact });
    clear();
    // El pedido ya existe con su código aunque el cliente nunca mande el mensaje.
    if (order.whatsappUrl) window.open(order.whatsappUrl, '_blank', 'noopener');
    navigate(`/pedido/${order.code}`, { replace: true });
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-5xl px-5 py-10 sm:px-12 sm:py-16">
      <h1 className="type-title">Finalizá tu pedido</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa/70">
        Al confirmar te damos un código de pedido y abrimos WhatsApp con el detalle listo para
        enviar. Reservamos tus prendas por 48 horas.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-10">
          <section className="space-y-5">
            <h2 className="text-sm font-semibold tracking-wide text-cocoa">Tus datos</h2>
            <TextField
              label="Nombre"
              value={contact.name}
              onChange={(event) => set('name', event.target.value)}
              autoComplete="name"
              placeholder="Como querés que te digamos"
            />
            <TextField
              label="WhatsApp"
              value={contact.phone}
              onChange={(event) => set('phone', event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              placeholder="700 12345"
              hint="Lo usamos para coordinar la entrega y para reconocerte si volvés a comprar."
            />
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold tracking-wide text-cocoa">
              Cómo querés recibirlo
            </h2>
            <div className="space-y-2">
              {FULFILLMENT_OPTIONS.map((item) => (
                <label
                  key={item.value}
                  className={`flex cursor-pointer items-start gap-3 px-4 py-3 ${
                    contact.fulfillment === item.value
                      ? 'bg-pink/35 ring-1 ring-cocoa/20'
                      : 'ring-1 ring-cocoa/10 hover:ring-cocoa/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfillment"
                    value={item.value}
                    checked={contact.fulfillment === item.value}
                    onChange={() => set('fulfillment', item.value)}
                    className="mt-1 h-4 w-4 accent-[#46251B]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-cocoa">{item.label}</span>
                    <span className="block text-xs text-cocoa/60">{item.detail}</span>
                  </span>
                </label>
              ))}
            </div>

            {option.needsCity ? (
              <SelectField
                label="Departamento"
                value={contact.city}
                onChange={(event) => set('city', event.target.value)}
              >
                <option value="">Elegí un departamento</option>
                {DEPARTMENTS.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </SelectField>
            ) : null}

            {option.needsAddress ? (
              <TextField
                label="Dirección"
                value={contact.address}
                onChange={(event) => set('address', event.target.value)}
                placeholder="Calle, número y referencia"
              />
            ) : null}

            <TextAreaField
              label="Algo que tengamos que saber"
              value={contact.note}
              onChange={(event) => set('note', event.target.value)}
              placeholder="Horarios, referencias, lo que quieras contarnos"
            />
          </section>
        </div>

        <aside className="h-fit bg-milk p-6">
          <h2 className="text-sm font-semibold tracking-wide text-cocoa">Tu pedido</h2>

          <ul className="mt-4 space-y-3 text-sm">
            {quote.data?.lines.map((line, index) => (
              <li key={`${line.variantId}-${index}`} className="flex justify-between gap-4">
                <span className="text-cocoa/75">
                  {line.quantity} × {line.productName}
                  <span className="block text-xs text-cocoa/50">
                    {line.colorName} · Talla {line.sizeName}
                  </span>
                </span>
                <span className="shrink-0 text-cocoa">{formatBs(line.lineTotalCents)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 border-t border-cocoa/15 pt-4 text-sm">
            <div className="flex justify-between text-cocoa/65">
              <span>Subtotal</span>
              <span>{formatBs(quote.data?.subtotalCents ?? 0)}</span>
            </div>
            {quote.data && quote.data.savingsCents > 0 ? (
              <div className="flex justify-between font-semibold text-berry">
                <span>Ahorro</span>
                <span>-{formatBs(quote.data.savingsCents)}</span>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between pt-2">
              <span className="font-semibold text-cocoa">Total</span>
              <span className="text-2xl font-bold text-cocoa">
                {formatBs(quote.data?.totalCents ?? 0)}
              </span>
            </div>
          </div>

          {placeOrder.isError ? (
            <div className="mt-4">
              <Estado
                tono="error"
                titulo={
                  placeOrder.error instanceof ApiError
                    ? placeOrder.error.message
                    : 'No pudimos registrar tu pedido. Probá de nuevo.'
                }
              />
            </div>
          ) : null}

          <Button type="submit" tone="pink" full className="mt-6" disabled={placeOrder.isPending}>
            {placeOrder.isPending ? 'Registrando tu pedido…' : 'Confirmar y abrir WhatsApp'}
          </Button>

          <p className="mt-3 text-xs leading-relaxed text-cocoa/55">
            Guardamos tu pedido con un código de seguimiento. Si WhatsApp no se abre, podés
            escribirnos después con ese código.
          </p>
        </aside>
      </div>
    </form>
  );
}

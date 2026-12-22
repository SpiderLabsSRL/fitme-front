import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { countItems, lineKey, useCart } from '@/features/cart/cart.store.js';
import { useQuote } from '@/features/checkout/checkout.api.js';
import { Button, ButtonLink } from '@/shared/ui/Button.js';
import { useTema } from '@/themes/context.js';
import { formatBs } from '@/shared/ui/money.js';

export function CartPage() {
  const navigate = useNavigate();
  const { lines, couponCode, setQuantity, remove, setCoupon } = useCart();
  const [couponDraft, setCouponDraft] = useState(couponCode);
  const quote = useQuote(lines, couponCode, '');
  const { Estado } = useTema();

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-12">
        <Estado
          tono="vacio"
          titulo="Tu carrito está vacío"
          detalle="Elegí tus prendas del catálogo y volvé acá para hacer el pedido."
          accion={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-12 sm:py-16">
      <h1 className="type-title">Tu carrito</h1>
      <p className="mt-2 text-sm text-cocoa/60">{countItems(lines)} prendas</p>

      <ul className="mt-10 divide-y divide-cocoa/10">
        {lines.map((line) => {
          const key = lineKey(line);
          const title = line.kind === 'variant' ? line.productName : line.name;
          const detail =
            line.kind === 'variant' ? `${line.colorName} · Talla ${line.sizeName}` : 'Conjunto';
          const unit = line.kind === 'variant' ? line.unitPriceCents : line.priceCents;

          return (
            <li key={key} className="flex gap-5 py-6">
              <div className="h-24 w-20 shrink-0 bg-butter-deep">
                {line.imageUrl ? (
                  <img src={line.imageUrl} alt="" className="h-full w-full object-contain" />
                ) : null}
              </div>

              <div className="flex-1">
                {line.kind === 'variant' ? (
                  <Link
                    to={`/prenda/${line.productSlug}`}
                    className="font-semibold text-cocoa hover:underline"
                  >
                    {title}
                  </Link>
                ) : (
                  <p className="font-semibold text-cocoa">{title}</p>
                )}
                <p className="mt-1 text-sm text-cocoa/60">{detail}</p>

                <div className="mt-3 flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-cocoa/60">
                    Cantidad
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={line.quantity}
                      onChange={(event) => setQuantity(key, Number(event.target.value))}
                      className="w-16 border-b-2 border-cocoa/25 bg-transparent py-1 text-center text-sm text-cocoa focus:border-berry focus:outline-none"
                      aria-label={`Cantidad de ${title}`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => remove(key)}
                    className="text-xs text-cocoa/55 underline underline-offset-4 hover:text-berry"
                  >
                    Quitar
                  </button>
                </div>
              </div>

              <p className="text-right text-sm font-semibold text-cocoa">
                {formatBs(unit * line.quantity)}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            setCoupon(couponDraft);
          }}
        >
          <label htmlFor="cupon" className="text-xs font-semibold tracking-wide text-cocoa/70">
            Cupón de descuento
          </label>
          <div className="flex gap-3">
            <input
              id="cupon"
              value={couponDraft}
              onChange={(event) => setCouponDraft(event.target.value)}
              placeholder="VERANO10"
              className="flex-1 border-0 border-b-2 border-cocoa/25 bg-transparent py-2 uppercase text-cocoa placeholder:text-cocoa/30 focus:border-berry focus:outline-none"
            />
            <Button type="submit" tone="ghost" size="sm">
              Aplicar
            </Button>
          </div>
          {quote.data?.couponMessage ? (
            <p className="text-xs font-medium text-berry">{quote.data.couponMessage}</p>
          ) : couponCode && quote.data?.couponDiscountCents ? (
            <p className="text-xs font-medium text-cocoa/70">
              Cupón {couponCode} aplicado: {formatBs(quote.data.couponDiscountCents)} menos
            </p>
          ) : null}
        </form>

        <div className="space-y-2 text-sm">
          <Row label="Subtotal" value={formatBs(quote.data?.subtotalCents ?? 0)} />
          {quote.data && quote.data.catalogDiscountCents > 0 ? (
            <Row
              label="Descuentos"
              value={`-${formatBs(quote.data.catalogDiscountCents)}`}
              accent
            />
          ) : null}
          {quote.data && quote.data.couponDiscountCents > 0 ? (
            <Row label="Cupón" value={`-${formatBs(quote.data.couponDiscountCents)}`} accent />
          ) : null}

          <div className="flex items-baseline justify-between border-t border-cocoa/15 pt-3">
            <span className="font-semibold text-cocoa">Total</span>
            <span className="text-2xl font-bold text-cocoa">
              {formatBs(quote.data?.totalCents ?? 0)}
            </span>
          </div>

          {quote.data && quote.data.savingsCents > 0 ? (
            <p className="text-right text-sm font-semibold text-berry">
              Te ahorrás {formatBs(quote.data.savingsCents)}
            </p>
          ) : null}

          <Button full onClick={() => navigate('/pedido')} className="mt-4">
            Continuar con el pedido
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-cocoa/65">{label}</span>
      <span className={accent ? 'font-semibold text-berry' : 'text-cocoa'}>{value}</span>
    </div>
  );
}

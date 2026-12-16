import { useState } from 'react';
import { useRegisterSale } from '@/features/admin/admin.api.js';
import { DEPARTMENTS, MANUAL_FULFILLMENT } from '@/features/checkout/fulfillment.js';
import type { ManualFulfillment } from '@/shared/api/types.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote } from '@/shared/ui/Feedback.js';
import { formatBs } from '@/shared/ui/money.js';
import { bsToCents, Card, inputClass, Labeled, PageHeader } from './ui.js';
import { VariantPicker } from './VariantPicker.js';

interface SaleLine {
  variantId: string;
  quantity: number;
  label: string;
  priceCents: number;
}

export function ManualSalePage() {
  const [lines, setLines] = useState<SaleLine[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [fulfillment, setFulfillment] = useState<ManualFulfillment>('PICKUP');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [discountType, setDiscountType] = useState<'NONE' | 'PERCENT' | 'FIXED_AMOUNT'>('NONE');
  const [discountValue, setDiscountValue] = useState('');
  const [lastCode, setLastCode] = useState<string | null>(null);

  const register = useRegisterSale();
  const entrega = MANUAL_FULFILLMENT.find((opcion) => opcion.value === fulfillment);

  const quitar = (variantId: string) =>
    setLines((current) => current.filter((line) => line.variantId !== variantId));

  const subtotal = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
  const discount =
    discountType === 'NONE'
      ? 0
      : discountType === 'PERCENT'
        ? Math.round((subtotal * Number(discountValue || 0)) / 100)
        : bsToCents(discountValue);
  const total = Math.max(0, subtotal - discount);

  const submit = async () => {
    const sale = await register.mutateAsync({
      items: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
      name: name || null,
      phone: phone || null,
      fulfillment,
      city: entrega?.needsCity ? city || null : null,
      address: entrega?.needsAddress ? address || null : null,
      note: note || null,
      discount:
        discountType === 'NONE'
          ? null
          : {
              type: discountType,
              value: discountType === 'PERCENT' ? Number(discountValue) : bsToCents(discountValue),
            },
    });
    setLastCode(sale.code);
    setLines([]);
    setName('');
    setPhone('');
    setNote('');
    setFulfillment('PICKUP');
    setCity('');
    setAddress('');
    setDiscountType('NONE');
    setDiscountValue('');
  };

  return (
    <>
      <PageHeader
        title="Registrar una venta"
        description="Para lo que se vendió fuera de la página. Descuenta el stock al guardar."
      />

      {lastCode ? (
        <p className="mb-4 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Venta registrada con el código <strong>{lastCode}</strong>.
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <h2 className="mb-3 text-sm font-semibold">Prendas vendidas</h2>

          <VariantPicker
            onPick={(variant) =>
              setLines((current) =>
                current.some((line) => line.variantId === variant.variantId)
                  ? current.map((line) =>
                      line.variantId === variant.variantId
                        ? { ...line, quantity: line.quantity + 1 }
                        : line,
                    )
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

          {lines.length === 0 ? (
            <p className="mt-4 text-sm text-panel-muted">
              Buscá una prenda arriba para empezar la venta.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-panel-line">
              {lines.map((line) => (
                <li key={line.variantId} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-sm">{line.label}</span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      value={line.quantity}
                      onChange={(event) =>
                        setLines((current) =>
                          Number(event.target.value) <= 0
                            ? current.filter((item) => item.variantId !== line.variantId)
                            : current.map((item) =>
                                item.variantId === line.variantId
                                  ? { ...item, quantity: Number(event.target.value) }
                                  : item,
                              ),
                        )
                      }
                      className={`${inputClass} w-20 text-center`}
                      aria-label={`Cantidad de ${line.label}`}
                    />
                    <span className="w-24 text-right text-sm font-semibold">
                      {formatBs(line.priceCents * line.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => quitar(line.variantId)}
                      className="text-xs text-berry underline underline-offset-4"
                      aria-label={`Quitar ${line.label}`}
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold">Datos y cierre</h2>

          <div className="space-y-4">
            <Labeled label="Nombre del cliente">
              <input
                className={inputClass}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Labeled>
            <Labeled
              label="Teléfono"
              hint="Con esto contamos cuántas veces compró."
            >
              <input
                className={inputClass}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="70012345"
              />
            </Labeled>

            <Labeled label="Cómo se entregó">
              <select
                className={inputClass}
                value={fulfillment}
                onChange={(event) => setFulfillment(event.target.value as ManualFulfillment)}
              >
                {MANUAL_FULFILLMENT.map((opcion) => (
                  <option key={opcion.value} value={opcion.value}>
                    {opcion.label}
                  </option>
                ))}
              </select>
            </Labeled>

            {entrega?.needsCity ? (
              <Labeled label="Departamento">
                <select
                  className={inputClass}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                >
                  <option value="">Elegí uno</option>
                  {DEPARTMENTS.map((departamento) => (
                    <option key={departamento} value={departamento}>
                      {departamento}
                    </option>
                  ))}
                </select>
              </Labeled>
            ) : null}

            {entrega?.needsAddress ? (
              <Labeled label="Dirección">
                <input
                  className={inputClass}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Calle, número, referencia"
                />
              </Labeled>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <Labeled label="Descuento">
                <select
                  className={inputClass}
                  value={discountType}
                  onChange={(event) =>
                    setDiscountType(event.target.value as typeof discountType)
                  }
                >
                  <option value="NONE">Sin descuento</option>
                  <option value="PERCENT">Porcentaje</option>
                  <option value="FIXED_AMOUNT">Monto en Bs</option>
                </select>
              </Labeled>
              {discountType !== 'NONE' ? (
                <Labeled label={discountType === 'PERCENT' ? 'Porcentaje' : 'Monto'}>
                  <input
                    className={inputClass}
                    value={discountValue}
                    onChange={(event) => setDiscountValue(event.target.value)}
                    inputMode="decimal"
                  />
                </Labeled>
              ) : null}
            </div>

            <Labeled label="Nota">
              <textarea
                className={inputClass}
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </Labeled>
          </div>

          <div className="mt-5 space-y-1 border-t border-panel-line pt-4 text-sm">
            <div className="flex justify-between text-panel-muted">
              <span>Subtotal</span>
              <span>{formatBs(subtotal)}</span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-berry">
                <span>Descuento</span>
                <span>-{formatBs(discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between pt-1 text-base font-bold">
              <span>Total</span>
              <span>{formatBs(total)}</span>
            </div>
          </div>

          {register.isError ? (
            <div className="mt-4">
              <ErrorNote
                message={
                  register.error instanceof ApiError
                    ? register.error.message
                    : 'No pudimos registrar la venta.'
                }
              />
            </div>
          ) : null}

          <Button
            full
            className="mt-5"
            disabled={lines.length === 0 || register.isPending}
            onClick={submit}
          >
            {register.isPending ? 'Guardando…' : 'Registrar la venta'}
          </Button>
        </Card>
      </div>
    </>
  );
}

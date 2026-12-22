import { useState } from 'react';
import { useCoupons, useSaveCoupon, useToggleCoupon } from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { Modal } from '@/shared/ui/Modal.js';
import { formatBs, formatDate } from '@/shared/ui/money.js';
import { bsToCents, Cell, inputClass, Labeled, PageHeader, Row, Table, Tag } from './ui.js';

export function CouponsPage() {
  const coupons = useCoupons();
  const toggle = useToggleCoupon();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Cupones"
        description="Se aplican al total del pedido, después de los descuentos del catálogo."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            Nuevo cupón
          </Button>
        }
      />

      {coupons.isPending ? (
        <Spinner label="Cargando cupones" />
      ) : (
        <Table head={['Código', 'Descuento', 'Mínimo', 'Usos', 'Por teléfono', 'Vence', 'Estado', '']}>
          {coupons.data?.items.map((coupon) => (
            <Row key={coupon.id}>
              <Cell>
                <span className="font-semibold">{coupon.code}</span>
              </Cell>
              <Cell>
                {coupon.type === 'PERCENT' ? `${coupon.value} %` : formatBs(coupon.value)}
              </Cell>
              <Cell align="right">
                {coupon.minTotalCents ? formatBs(coupon.minTotalCents) : '—'}
              </Cell>
              <Cell align="right">
                {coupon.usedCount}
                {coupon.maxUses ? ` / ${coupon.maxUses}` : ''}
              </Cell>
              <Cell align="right">{coupon.perPhoneLimit ?? 'Sin límite'}</Cell>
              <Cell>{coupon.endsAt ? formatDate(coupon.endsAt) : '—'}</Cell>
              <Cell>
                {coupon.isActive ? <Tag tone="done">Activo</Tag> : <Tag tone="off">Apagado</Tag>}
              </Cell>
              <Cell align="right">
                <button
                  type="button"
                  className="text-xs font-semibold underline underline-offset-4"
                  onClick={() => toggle.mutate({ id: coupon.id, isActive: !coupon.isActive })}
                >
                  {coupon.isActive ? 'Apagar' : 'Encender'}
                </button>
              </Cell>
            </Row>
          ))}
        </Table>
      )}

      {creating ? <CouponForm onClose={() => setCreating(false)} /> : null}
    </>
  );
}

function CouponForm({ onClose }: { onClose: () => void }) {
  const save = useSaveCoupon();
  const [code, setCode] = useState('');
  const [type, setType] = useState<'PERCENT' | 'FIXED_AMOUNT'>('PERCENT');
  const [value, setValue] = useState('');
  const [minTotal, setMinTotal] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [perPhone, setPerPhone] = useState('1');
  const [endsAt, setEndsAt] = useState('');

  return (
    <Modal open title="Nuevo cupón" onClose={onClose}>
      <div className="space-y-4">
        <Labeled label="Código" hint="Lo que el cliente escribe en el carrito.">
          <input
            className={`${inputClass} uppercase`}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="VERANO10"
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
              <option value="FIXED_AMOUNT">Monto en Bs</option>
            </select>
          </Labeled>
          <Labeled label={type === 'PERCENT' ? 'Porcentaje' : 'Monto'}>
            <input
              className={inputClass}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              inputMode="decimal"
            />
          </Labeled>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Labeled label="Compra mínima">
            <input
              className={inputClass}
              value={minTotal}
              onChange={(event) => setMinTotal(event.target.value)}
              inputMode="decimal"
            />
          </Labeled>
          <Labeled label="Usos totales">
            <input
              className={inputClass}
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
              inputMode="numeric"
            />
          </Labeled>
          <Labeled label="Por teléfono">
            <input
              className={inputClass}
              value={perPhone}
              onChange={(event) => setPerPhone(event.target.value)}
              inputMode="numeric"
            />
          </Labeled>
        </div>

        <Labeled label="Vence el">
          <input
            className={inputClass}
            type="date"
            value={endsAt}
            onChange={(event) => setEndsAt(event.target.value)}
          />
        </Labeled>

        {save.isError ? (
          <ErrorNote
            message={
              save.error instanceof ApiError ? save.error.message : 'No pudimos crear el cupón.'
            }
          />
        ) : null}

        <Button
          full
          disabled={!code || !value || save.isPending}
          onClick={async () => {
            await save.mutateAsync({
              code,
              type,
              value: type === 'PERCENT' ? Number(value) : bsToCents(value),
              minTotalCents: minTotal ? bsToCents(minTotal) : null,
              maxUses: maxUses ? Number(maxUses) : null,
              perPhoneLimit: perPhone ? Number(perPhone) : null,
              endsAt: endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null,
            });
            onClose();
          }}
        >
          Crear cupón
        </Button>
      </div>
    </Modal>
  );
}

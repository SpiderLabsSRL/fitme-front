import { useState } from 'react';
import { useReplaceOrderItems } from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote } from '@/shared/ui/Feedback.js';
import { formatBs } from '@/shared/ui/money.js';
import type { AdminOrder } from '@/shared/api/types.js';
import { inputClass } from './ui.js';
import { VariantPicker } from './VariantPicker.js';

interface DraftLine {
  variantId: string;
  quantity: number;
  label: string;
  priceCents: number;
}

/**
 * El cliente cambió de opinión por WhatsApp. Acá se rehace el pedido entero:
 * al guardar, el backend libera las reservas viejas y toma las nuevas.
 */
export function OrderEditor({ order, onDone }: { order: AdminOrder; onDone: () => void }) {
  const [lines, setLines] = useState<DraftLine[]>(
    order.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
      label: `${item.productName} · ${item.colorName} · Talla ${item.sizeName}`,
      priceCents: item.unitPriceCents,
    })),
  );
  const replace = useReplaceOrderItems();

  const setQuantity = (variantId: string, quantity: number) =>
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => line.variantId !== variantId)
        : current.map((line) => (line.variantId === variantId ? { ...line, quantity } : line)),
    );

  const total = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);

  return (
    <div className="space-y-4 border border-dashed border-panel-line p-4">
      <p className="text-xs font-semibold text-panel-muted">
        Cambiá las prendas del pedido. Al guardar se recalculan la reserva y el precio.
      </p>

      <ul className="divide-y divide-panel-line">
        {lines.map((line) => (
          <li key={line.variantId} className="flex items-center justify-between gap-3 py-2">
            <span className="text-sm">{line.label}</span>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={0}
                max={50}
                value={line.quantity}
                onChange={(event) => setQuantity(line.variantId, Number(event.target.value))}
                className={`${inputClass} w-20 text-center`}
                aria-label={`Cantidad de ${line.label}`}
              />
              <span className="w-24 text-right text-sm font-semibold">
                {formatBs(line.priceCents * line.quantity)}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <VariantPicker
        label="Agregar otra prenda"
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

      <p className="text-right text-sm font-bold">Nuevo total estimado: {formatBs(total)}</p>

      {replace.isError ? (
        <ErrorNote
          message={
            replace.error instanceof ApiError
              ? replace.error.message
              : 'No pudimos guardar los cambios.'
          }
        />
      ) : null}

      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={lines.length === 0 || replace.isPending}
          onClick={async () => {
            await replace.mutateAsync({
              id: order.id,
              items: lines.map((line) => ({
                variantId: line.variantId,
                quantity: line.quantity,
              })),
            });
            onDone();
          }}
        >
          Guardar los cambios
        </Button>
        <Button size="sm" tone="ghost" onClick={onDone}>
          Descartar
        </Button>
      </div>
    </div>
  );
}

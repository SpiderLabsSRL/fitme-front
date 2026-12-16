import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import type { PickedVariant } from './VariantPicker.js';

const registrar = vi.fn();

vi.mock('@/features/admin/admin.api.js', () => ({
  useRegisterSale: () => ({
    mutateAsync: registrar,
    isPending: false,
    isError: false,
    error: null,
  }),
}));

/**
 * El buscador se prueba aparte; acá sólo hace falta poder elegir una prenda,
 * así que se reemplaza por un botón que entrega una ya armada.
 */
const PRENDA: PickedVariant = {
  variantId: 'v-rojo-s',
  productName: 'Enterizo manga cero',
  colorName: 'Rojo',
  sizeName: 'S',
  sku: 'ENT-ROJ-S',
  priceCents: 27000,
  available: 4,
};

vi.mock('./VariantPicker.js', () => ({
  VariantPicker: ({ onPick }: { onPick: (variant: PickedVariant) => void }) => (
    <button type="button" onClick={() => onPick(PRENDA)}>
      Elegir prenda de prueba
    </button>
  ),
}));

const { ManualSalePage } = await import('./ManualSalePage.js');

const ETIQUETA = 'Enterizo manga cero · Rojo · Talla S';

async function conUnaPrenda() {
  renderWithProviders(<ManualSalePage />);
  await userEvent.click(screen.getByRole('button', { name: 'Elegir prenda de prueba' }));
}

describe('registrar una venta', () => {
  beforeEach(() => {
    registrar.mockReset();
    registrar.mockResolvedValue({ code: 'FIT-7K2M9' });
  });

  // Antes la única salida era poner la cantidad en cero, que no se adivina.
  it('deja sacar una prenda elegida por error', async () => {
    await conUnaPrenda();
    expect(screen.getByText(ETIQUETA)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: `Quitar ${ETIQUETA}` }));

    expect(screen.queryByText(ETIQUETA)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar la venta' })).toBeDisabled();
  });

  it('registra un retiro en tienda sin pedir dirección', async () => {
    await conUnaPrenda();
    await userEvent.click(screen.getByRole('button', { name: 'Registrar la venta' }));

    expect(registrar).toHaveBeenCalledWith(
      expect.objectContaining({ fulfillment: 'PICKUP', city: null, address: null }),
    );
  });

  it('pide departamento y dirección cuando la venta se envió', async () => {
    await conUnaPrenda();
    await userEvent.selectOptions(
      screen.getByLabelText('Cómo se entregó'),
      'NATIONAL_SHIPPING',
    );
    await userEvent.selectOptions(screen.getByLabelText('Departamento'), 'Santa Cruz');
    await userEvent.type(screen.getByLabelText('Dirección'), 'Av. Siempre Viva 742');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar la venta' }));

    expect(registrar).toHaveBeenCalledWith(
      expect.objectContaining({
        fulfillment: 'NATIONAL_SHIPPING',
        city: 'Santa Cruz',
        address: 'Av. Siempre Viva 742',
      }),
    );
  });
});

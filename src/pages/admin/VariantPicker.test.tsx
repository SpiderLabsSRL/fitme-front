import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import type { AdminProduct, AdminVariant } from '@/shared/api/types.js';

const useAdminProducts = vi.fn();
vi.mock('@/features/admin/admin.api.js', () => ({
  useAdminProducts: (...args: unknown[]) => useAdminProducts(...args),
}));

const { VariantPicker } = await import('./VariantPicker.js');

function aVariant(overrides: Partial<AdminVariant> = {}): AdminVariant {
  return {
    id: 'v-rojo-s',
    colorId: 'col-rojo',
    colorName: 'Rojo',
    colorHex: '#C62828',
    sizeId: 'siz-s',
    sizeName: 'S',
    sku: 'ENT-ROJ-S',
    priceOverrideCents: null,
    effectivePriceCents: 27000,
    isVisible: true,
    stock: { onHand: 4, reserved: 0, available: 4 },
    ...overrides,
  };
}

function catalogoCon(variants: AdminVariant[]) {
  const product: AdminProduct = {
    id: 'p-1',
    name: 'Enterizo manga cero',
    slug: 'enterizo-manga-cero',
    description: '',
    priceCents: 27000,
    isVisible: true,
    isArchived: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    category: null,
    images: [],
    variants,
  };
  useAdminProducts.mockReturnValue({ data: { items: [product] } });
}

async function buscar() {
  await userEvent.type(screen.getByLabelText('Buscar una prenda'), 'enterizo');
}

describe('buscador de prendas del panel', () => {
  beforeEach(() => {
    useAdminProducts.mockReset();
  });

  it('no ofrece una talla agotada', async () => {
    catalogoCon([
      aVariant(),
      aVariant({
        id: 'v-rojo-m',
        sizeId: 'siz-m',
        sizeName: 'M',
        stock: { onHand: 0, reserved: 0, available: 0 },
      }),
    ]);
    renderWithProviders(<VariantPicker onPick={() => {}} />);
    await buscar();

    expect(screen.getByText(/Talla S/)).toBeInTheDocument();
    expect(screen.queryByText(/Talla M/)).not.toBeInTheDocument();
  });

  // Decir "no encontramos prendas con ese nombre" cuando la prenda existe y
  // está agotada manda a buscarla de nuevo, escrita de otra forma.
  it('distingue no encontrar la prenda de que no quede stock', async () => {
    catalogoCon([aVariant({ stock: { onHand: 0, reserved: 0, available: 0 } })]);
    renderWithProviders(<VariantPicker onPick={() => {}} />);
    await buscar();

    expect(screen.getByText(/no queda stock de ninguna talla/i)).toBeInTheDocument();
  });

  it('ofrece lo agotado cuando se lo pide, para armar un conjunto', async () => {
    catalogoCon([aVariant({ stock: { onHand: 0, reserved: 0, available: 0 } })]);
    renderWithProviders(<VariantPicker onPick={() => {}} incluirAgotadas />);
    await buscar();

    expect(screen.getByText(/Talla S/)).toBeInTheDocument();
  });
});

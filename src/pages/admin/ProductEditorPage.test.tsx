import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import type { AdminProduct, AdminVariant, ProductImage } from '@/shared/api/types.js';

const sinUsar = { mutate: vi.fn(), isPending: false, isError: false, error: null };

function variante(colorId: string, colorName: string, sizeName: string): AdminVariant {
  return {
    id: `v-${colorId}-${sizeName}`,
    colorId,
    colorName,
    colorHex: '#C62828',
    sizeId: `siz-${sizeName}`,
    sizeName,
    sku: `SKU-${colorId}-${sizeName}`,
    priceOverrideCents: null,
    effectivePriceCents: 27000,
    isVisible: true,
    stock: { onHand: 3, reserved: 0, available: 3 },
  };
}

function foto(id: string, colorId: string | null): ProductImage & { position: number } {
  return {
    id,
    colorId,
    thumbUrl: `https://cdn.example/${id}-thumb.webp`,
    cardUrl: `https://cdn.example/${id}-card.webp`,
    fullUrl: `https://cdn.example/${id}-full.webp`,
    placeholder: '',
    width: 800,
    height: 1000,
    alt: `foto ${id}`,
    position: 0,
  };
}

const PRENDA: AdminProduct = {
  id: 'p-1',
  name: 'Enterizo manga cero',
  slug: 'enterizo-manga-cero',
  description: '',
  priceCents: 27000,
  isVisible: true,
  isArchived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  category: null,
  images: [
    foto('general', null),
    foto('rojo-1', 'col-rojo'),
    foto('rojo-2', 'col-rojo'),
    foto('negro-1', 'col-negro'),
  ],
  variants: [
    variante('col-rojo', 'Rojo', 'S'),
    variante('col-rojo', 'Rojo', 'M'),
    variante('col-negro', 'Negro', 'S'),
    variante('col-verde', 'Verde', 'S'),
  ],
};

vi.mock('@/features/admin/admin.api.js', () => ({
  useAdminProduct: () => ({ data: PRENDA, isPending: false }),
  useColors: () => ({ data: { items: [] } }),
  useSizes: () => ({ data: { items: [] } }),
  useAdminCategories: () => ({ data: { items: [] } }),
  useSaveProduct: () => sinUsar,
  useUploadImage: () => sinUsar,
  useDeleteImage: () => sinUsar,
  useSetVariantVisibility: () => sinUsar,
}));

vi.mock('react-router-dom', async () => {
  const real = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...real, useParams: () => ({ id: 'p-1' }), useNavigate: () => vi.fn() };
});

const { ProductEditorPage } = await import('./ProductEditorPage.js');

/** Las fotos de un grupo, buscadas por su encabezado. */
function grupo(titulo: RegExp) {
  return screen.getByRole('heading', { name: titulo }).parentElement!;
}

describe('editor de prendas', () => {
  it('ofrece volver a la lista', () => {
    renderWithProviders(<ProductEditorPage />);
    expect(screen.getByRole('link', { name: /todas las prendas/i })).toHaveAttribute(
      'href',
      '/admin/prendas',
    );
  });

  // En una sola fila revuelta no hay forma de saber qué foto es de qué color.
  it('separa las fotos por color y cuenta cuántas tiene cada uno', () => {
    renderWithProviders(<ProductEditorPage />);

    expect(within(grupo(/Rojo · 2/)).getAllByRole('img')).toHaveLength(2);
    expect(within(grupo(/Negro · 1/)).getAllByRole('img')).toHaveLength(1);
    expect(within(grupo(/Para toda la prenda · 1/)).getAllByRole('img')).toHaveLength(1);
  });

  it('al elegir un color deja a la vista sólo las fotos de ese color', async () => {
    renderWithProviders(<ProductEditorPage />);
    await userEvent.selectOptions(screen.getByLabelText(/Asociar a un color/), 'col-rojo');

    expect(screen.getAllByRole('img')).toHaveLength(2);
    expect(screen.queryByRole('heading', { name: /Negro/ })).not.toBeInTheDocument();
  });

  it('avisa cuando el color elegido todavía no tiene fotos', async () => {
    renderWithProviders(<ProductEditorPage />);
    await userEvent.selectOptions(screen.getByLabelText(/Asociar a un color/), 'col-verde');

    expect(screen.getByText(/no hay fotos de este color/i)).toBeInTheDocument();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });
});

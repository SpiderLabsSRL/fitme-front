import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import type { Discount } from '@/shared/api/types.js';

const categorias = [
  { id: 'cat-conjuntos', name: 'Conjuntos', isVisible: true },
  { id: 'cat-pants', name: 'Pants', isVisible: false },
];

let discounts: Discount[] = [];

vi.mock('@/features/admin/admin.api.js', () => ({
  useDiscounts: () => ({ data: { items: discounts }, isPending: false }),
  useSaveDiscount: () => ({ mutate: vi.fn(), isPending: false, isError: false, error: null }),
  useSetDiscountActive: () => ({ mutate: vi.fn() }),
  useDeleteDiscount: () => ({ mutate: vi.fn() }),
  useAdminCategories: () => ({ data: { items: categorias } }),
  useAdminProducts: () => ({ data: { items: [] } }),
}));

const { DiscountsPage } = await import('./DiscountsPage.js');

function unDescuento(overrides: Partial<Discount> = {}): Discount {
  return {
    id: 'd-1',
    name: 'Promo lanzamiento',
    type: 'PERCENT',
    value: 20,
    endMode: 'NONE',
    startsAt: null,
    endsAt: null,
    isActive: true,
    priority: 0,
    targets: [],
    ...overrides,
  };
}

async function abrirPorCategoria(abrir: string) {
  const user = userEvent.setup();
  renderWithProviders(<DiscountsPage />);
  await user.click(screen.getByRole('button', { name: abrir }));
  await user.click(screen.getByRole('button', { name: 'Por categoría' }));
  return user;
}

describe('a qué puede apuntar un descuento', () => {
  // Un descuento sobre una categoría oculta no rebaja nada: no se ve en la tienda.
  it('no ofrece categorías que la tienda no muestra', async () => {
    discounts = [];
    await abrirPorCategoria('Nuevo descuento');

    expect(screen.getByRole('checkbox', { name: 'Conjuntos' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /Pants/ })).toBeNull();
  });

  // Filtrar no puede significar sacarle al descuento algo que ya tenía puesto.
  it('deja a la vista, marcada, una categoría oculta que el descuento ya tenía', async () => {
    discounts = [
      unDescuento({
        targets: [
          {
            id: 't-1',
            scope: 'CATEGORY',
            variantId: null,
            productId: null,
            categoryId: 'cat-pants',
            category: { name: 'Pants' },
          },
        ],
      }),
    ];
    await abrirPorCategoria('Editar');

    const oculta = screen.getByRole('checkbox', { name: 'Pants (oculta)' });
    expect(oculta).toBeChecked();
  });
});

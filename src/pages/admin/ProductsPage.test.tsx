import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import type { AdminProduct } from '@/shared/api/types.js';

const archivar = vi.fn();
const desarchivar = vi.fn();
const cambiarVisibilidad = vi.fn();

function prenda(overrides: Partial<AdminProduct> = {}): AdminProduct {
  return {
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
    variants: [],
    ...overrides,
  };
}

let items: AdminProduct[] = [];

vi.mock('@/features/admin/admin.api.js', () => ({
  useAdminProducts: () => ({ data: { items }, isPending: false }),
  useArchiveProduct: () => ({ mutate: archivar, isError: false, error: null }),
  useUnarchiveProduct: () => ({ mutate: desarchivar, isError: false, error: null }),
  useSetProductVisibility: () => ({ mutate: cambiarVisibilidad, isError: false, error: null }),
}));

const { ProductsPage } = await import('./ProductsPage.js');

function filaDe(nombre: string) {
  return screen.getByRole('link', { name: nombre }).closest('tr')!;
}

describe('listado de prendas', () => {
  beforeEach(() => {
    desarchivar.mockReset();
    archivar.mockReset();
  });

  it('una prenda en la tienda se puede ocultar o archivar', () => {
    items = [prenda()];
    renderWithProviders(<ProductsPage />);
    const fila = filaDe('Enterizo manga cero');

    expect(within(fila).getByRole('button', { name: 'Ocultar' })).toBeInTheDocument();
    expect(within(fila).getByRole('button', { name: 'Archivar' })).toBeInTheDocument();
  });

  // Archivar no borra nada, así que no puede ser un camino de ida.
  it('una prenda archivada se puede sacar del archivo', async () => {
    items = [prenda({ isArchived: true, isVisible: false })];
    renderWithProviders(<ProductsPage />);
    const fila = filaDe('Enterizo manga cero');

    expect(within(fila).queryByRole('button', { name: 'Archivar' })).not.toBeInTheDocument();
    await userEvent.click(within(fila).getByRole('button', { name: 'Sacar del archivo' }));

    expect(desarchivar).toHaveBeenCalledWith('p-1');
  });
});

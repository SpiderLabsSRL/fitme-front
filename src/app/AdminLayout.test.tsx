import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render.js';
import type { StoreInfo } from '@/shared/api/types.js';

let tienda: Partial<StoreInfo> | undefined = { name: 'Caliga' };
let haySesion = true;

vi.mock('@/features/catalog/catalog.api.js', () => ({
  useStoreInfo: () => ({ data: tienda }),
}));

vi.mock('@/features/auth/auth.api.js', async (importarReal) => {
  const real = await importarReal<typeof import('@/features/auth/auth.api.js')>();
  return {
    can: real.can,
    useLogout: () => ({ mutateAsync: vi.fn() }),
    useLogin: () => ({ mutate: vi.fn(), isPending: false, isError: false, error: null }),
    useSession: () =>
      haySesion
        ? {
            isPending: false,
            isError: false,
            data: {
              principal: {
                userId: 'u-1',
                email: 'gabi@caliga.bo',
                name: 'Gabi',
                roleId: 'r-1',
                roleName: 'Administrador',
                grantsAll: true,
                permissions: [],
              },
            },
          }
        : { isPending: false, isError: true, data: undefined },
  };
});

const { AdminLayout } = await import('./AdminLayout.js');

/**
 * El panel lo usan todas las tiendas: el nombre de arriba es de quien entró,
 * no el de la primera tienda de la plataforma.
 */
describe('el encabezado del panel', () => {
  it('lleva el nombre de la tienda que está usándolo', async () => {
    tienda = { name: 'Caliga' };
    haySesion = true;
    renderWithProviders(<AdminLayout />, '/admin');

    expect(await screen.findByText('Caliga')).toBeInTheDocument();
    expect(screen.queryByText('FITMÉ')).toBeNull();
  });

  it('también en la pantalla de entrada, antes de haber sesión', async () => {
    tienda = { name: 'Caliga' };
    haySesion = false;
    renderWithProviders(<AdminLayout />, '/admin');

    expect(await screen.findByText('Caliga')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /entrá al panel/i })).toBeInTheDocument();
  });

  it('mientras no sabe de qué tienda es, no nombra ninguna', async () => {
    tienda = undefined;
    haySesion = true;
    renderWithProviders(<AdminLayout />, '/admin');

    expect(await screen.findByText('Tienda')).toBeInTheDocument();
    expect(screen.queryByText('FITMÉ')).toBeNull();
  });
});

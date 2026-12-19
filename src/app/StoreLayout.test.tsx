import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render.js';
import type { StoreInfo } from '@/shared/api/types.js';

let tienda: StoreInfo | undefined;

vi.mock('@/features/catalog/catalog.api.js', () => ({
  useStoreInfo: () => ({ data: tienda }),
}));

const { StoreLayout } = await import('./StoreLayout.js');

function unaTienda(overrides: Partial<StoreInfo> = {}): StoreInfo {
  return {
    name: 'Caliga',
    slug: 'caliga',
    theme: 'vitrina',
    hasBundles: false,
    whatsapp: '59170000000',
    aboutText: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    addressText: 'Cochabamba, Bolivia',
    shippingNote: 'Envíos a todo el país.',
    brand: {
      logoUrl: '',
      primaryColor: '',
      surfaceColor: '',
      inkColor: '',
      accentColor: '',
    },
    ...overrides,
  };
}

describe('el menú de la tienda', () => {
  it('no ofrece conjuntos a una tienda que no los arma', async () => {
    tienda = unaTienda();
    renderWithProviders(<StoreLayout />);

    expect((await screen.findAllByText('Caliga')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: 'Conjuntos' })).toBeNull();
    expect(screen.getAllByRole('link', { name: 'Catálogo' }).length).toBeGreaterThan(0);
  });

  it('los ofrece a la tienda que sí los tiene', async () => {
    tienda = unaTienda({ name: 'FITMÉ', slug: 'fitme', hasBundles: true });
    renderWithProviders(<StoreLayout />);

    expect((await screen.findAllByRole('link', { name: 'Conjuntos' })).length).toBeGreaterThan(0);
  });

  // Mientras la tienda carga no se sabe cómo se llama, y poner el nombre de
  // otra —el de la primera tienda de la plataforma— es filtrarla.
  it('mientras no sabe de qué tienda es, no nombra ninguna', async () => {
    tienda = undefined;
    renderWithProviders(<StoreLayout />);

    expect((await screen.findAllByText('Tienda')).length).toBeGreaterThan(0);
    expect(screen.queryByText('FITMÉ')).toBeNull();
  });
});

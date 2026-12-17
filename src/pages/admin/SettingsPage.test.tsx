import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import { SettingsPage } from './SettingsPage.js';

const CONFIGURACION: Record<string, unknown> = {
  'store.whatsapp': '59170000000',
  'store.aboutText': 'Ropa deportiva hecha en Cochabamba',
  'store.addressText': 'Cochabamba, Bolivia',
  'store.shippingNote': 'Envíos a todo el país',
  'store.instagram': '@fitme.bo',
  'store.tiktok': '',
  'store.facebook': '',
  'brand.theme': 'nordico',
  'brand.primaryColor': '#FBBCD4',
  'brand.surfaceColor': '#FFF9C7',
  'brand.inkColor': '#46251B',
  'brand.accentColor': '#8C2F4D',
  'inventory.agingThresholdDays': 90,
};

function respuesta(body: unknown) {
  return { status: 200, ok: true, json: () => Promise.resolve(body) } as Response;
}

/** Cada llamada que salió, con su método y su dirección. */
function pedidos(): { metodo: string; url: string; cuerpo: unknown }[] {
  return vi.mocked(globalThis.fetch).mock.calls.map(([url, init]) => ({
    metodo: init?.method ?? 'GET',
    url: String(url),
    cuerpo: init?.body ? JSON.parse(String(init.body)) : undefined,
  }));
}

describe('guardar la configuración', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn((url: string | URL | Request) => {
      const texto = String(url);
      if (texto.endsWith('/settings')) return Promise.resolve(respuesta(CONFIGURACION));
      return Promise.resolve(respuesta({ items: [] }));
    }) as unknown as typeof fetch;
  });

  afterEach(() => vi.restoreAllMocks());

  /**
   * Antes esta pantalla guardaba clave por clave: trece escrituras, cada una
   * invalidando el panel entero. Lo que se prueba acá no es el resultado sino
   * la cantidad, porque era la cantidad lo que estaba mal.
   */
  it('manda un solo pedido con la pantalla entera', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);
    await screen.findByRole('button', { name: 'Guardar cambios' });

    vi.mocked(globalThis.fetch).mockClear();
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(pedidos().filter((p) => p.metodo === 'PUT')).toHaveLength(1));
    // Y ninguna relectura: la respuesta ya trae la configuración guardada.
    await waitFor(() => expect(pedidos()).toHaveLength(1));
  });

  it('manda las trece claves juntas', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);
    await screen.findByRole('button', { name: 'Guardar cambios' });

    vi.mocked(globalThis.fetch).mockClear();
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(pedidos()).toHaveLength(1));
    const enviado = pedidos()[0]?.cuerpo as Record<string, unknown>;

    expect(Object.keys(enviado)).toHaveLength(13);
    expect(enviado['store.whatsapp']).toBe('59170000000');
    expect(enviado['brand.inkColor']).toBe('#46251B');
    expect(enviado['inventory.agingThresholdDays']).toBe(90);
  });
});

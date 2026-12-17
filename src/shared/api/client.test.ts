import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './client.js';
import { clearToken, readToken, saveToken } from './token.js';

function respuesta(body: unknown, status = 200) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: () => Promise.resolve(body),
  } as Response;
}

function cabecerasDelUltimoPedido(): Record<string, string> {
  const llamada = vi.mocked(globalThis.fetch).mock.calls[0];
  return (llamada?.[1]?.headers ?? {}) as Record<string, string>;
}

describe('cómo viaja la sesión en cada pedido', () => {
  beforeEach(() => {
    clearToken();
    globalThis.fetch = vi.fn().mockResolvedValue(respuesta({ ok: true }));
  });

  afterEach(() => {
    clearToken();
    vi.restoreAllMocks();
  });

  // La cookie no sobrevive a un panel y una API en dominios distintos.
  it('manda el token en la cabecera cuando hay sesión guardada', async () => {
    saveToken('un-token');
    await api.get('/api/admin/products');

    expect(cabecerasDelUltimoPedido().Authorization).toBe('Bearer un-token');
  });

  it('no inventa una cabecera vacía cuando no hay sesión', async () => {
    await api.get('/api/shop/products');

    expect(cabecerasDelUltimoPedido().Authorization).toBeUndefined();
  });

  // Un FormData arma su propio Content-Type con el separador adentro.
  it('deja que FormData ponga su propio tipo de contenido', async () => {
    saveToken('un-token');
    await api.post('/api/admin/media', new FormData());

    const headers = cabecerasDelUltimoPedido();
    expect(headers['Content-Type']).toBeUndefined();
    expect(headers.Authorization).toBe('Bearer un-token');
  });

  // Guardar un token vencido hace que la próxima visita crea que hay sesión.
  it('tira el token cuando la API contesta 401', async () => {
    saveToken('vencido');
    globalThis.fetch = vi.fn().mockResolvedValue(respuesta({ error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión' } }, 401));

    await expect(api.get('/api/admin/products')).rejects.toBeInstanceOf(ApiError);
    expect(readToken()).toBeNull();
  });
});

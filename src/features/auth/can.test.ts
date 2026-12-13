import { describe, expect, it } from 'vitest';
import { can } from './auth.api.js';
import type { Principal } from '@/shared/api/types.js';

const ventas: Principal = {
  userId: 'u-1',
  email: 'ventas@fitme.bo',
  name: 'Ventas',
  roleId: 'r-1',
  roleName: 'Ventas',
  grantsAll: false,
  permissions: ['orders:read', 'orders:complete'],
};

describe('can', () => {
  it('niega todo sin sesión', () => {
    expect(can(undefined, 'orders:read')).toBe(false);
  });

  it('deja pasar un permiso del rol', () => {
    expect(can(ventas, 'orders:complete')).toBe(true);
  });

  it('niega un permiso que el rol no tiene', () => {
    expect(can(ventas, 'products:write')).toBe(false);
  });

  it('el administrador puede todo', () => {
    expect(can({ ...ventas, grantsAll: true, permissions: [] }, 'products:write')).toBe(true);
  });
});

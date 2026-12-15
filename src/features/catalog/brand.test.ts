import { describe, expect, it } from 'vitest';
import { applyBrand, shade } from './brand.js';
import type { StoreBrand } from '@/shared/api/types.js';

function aBrand(overrides: Partial<StoreBrand> = {}): StoreBrand {
  return {
    logoUrl: '',
    primaryColor: '#2f6f4f',
    surfaceColor: '#f2f5ef',
    inkColor: '#1f2d24',
    accentColor: '#aabbcc',
    ...overrides,
  };
}

describe('shade', () => {
  it('oscurece con un factor menor a uno', () => {
    expect(shade('#808080', 0.5)).toBe('#404040');
  });

  it('aclara con un factor mayor a uno', () => {
    expect(shade('#000000', 2)).toBe('#ffffff');
  });

  it('no se pasa de blanco ni de negro', () => {
    expect(shade('#ffffff', 2)).toBe('#ffffff');
    expect(shade('#000000', 0.5)).toBe('#000000');
  });

  it('deja igual lo que no es un color', () => {
    expect(shade('verde', 0.5)).toBe('verde');
  });
});

describe('applyBrand', () => {
  it('pinta los tokens de la tienda', () => {
    const root = document.createElement('div');
    applyBrand(aBrand(), root);
    expect(root.style.getPropertyValue('--color-pink')).toBe('#2f6f4f');
    expect(root.style.getPropertyValue('--color-butter')).toBe('#f2f5ef');
    expect(root.style.getPropertyValue('--color-cocoa')).toBe('#1f2d24');
    expect(root.style.getPropertyValue('--color-berry')).toBe('#aabbcc');
  });

  it('deriva los tonos de apoyo para que no queden del color anterior', () => {
    const root = document.createElement('div');
    applyBrand(aBrand(), root);
    expect(root.style.getPropertyValue('--color-pink-deep')).not.toBe('');
    expect(root.style.getPropertyValue('--color-pink-deep')).not.toBe('#2f6f4f');
    expect(root.style.getPropertyValue('--color-cocoa-soft')).not.toBe('#1f2d24');
  });

  it('ignora un color inválido en vez de romper la página', () => {
    const root = document.createElement('div');
    applyBrand(aBrand({ primaryColor: 'rojo' }), root);
    expect(root.style.getPropertyValue('--color-pink')).toBe('');
    expect(root.style.getPropertyValue('--color-cocoa')).toBe('#1f2d24');
  });

  it('no hace nada sin marca', () => {
    const root = document.createElement('div');
    applyBrand(undefined, root);
    expect(root.getAttribute('style')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { applyBrand, applyFuentes, legibleSobreClaro, luminancia, shade } from './tokens.js';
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

describe('luminancia', () => {
  it('ordena los colores de oscuro a claro', () => {
    expect(luminancia('#000000')).toBe(0);
    expect(luminancia('#ffffff')).toBeCloseTo(1, 5);
    expect(luminancia('#fbbcd4')).toBeGreaterThan(luminancia('#2f6f4f'));
  });

  it('no se rompe con algo que no es un color', () => {
    expect(luminancia('rosa')).toBe(0);
  });
});

describe('la marca sobre una fotografía', () => {
  it('usa el color de la marca cuando es claro', () => {
    const root = document.createElement('div');
    applyBrand(
      { logoUrl: '', primaryColor: '#FBBCD4', surfaceColor: '', inkColor: '', accentColor: '' },
      root,
    );
    expect(root.style.getPropertyValue('--color-marca-sobre-foto')).toBe('#fbbcd4');
  });

  it('se pasa al blanco cuando la marca es oscura y se perdería en la sombra', () => {
    const root = document.createElement('div');
    applyBrand(
      { logoUrl: '', primaryColor: '#2F6F4F', surfaceColor: '', inkColor: '', accentColor: '' },
      root,
    );
    expect(root.style.getPropertyValue('--color-marca-sobre-foto')).toBe('#ffffff');
  });
});

/**
 * El panel vive sobre blanco. Un color de marca pastel ahí no se lee, y
 * cambiarlo por negro sería borrar la marca justo donde se la quiere ver.
 */
describe('legibleSobreClaro', () => {
  const contraste = (hex: string) => 1.05 / (luminancia(hex) + 0.05);

  it('oscurece un pastel hasta que se lee sobre blanco', () => {
    const resultado = legibleSobreClaro('#FBBCD4');

    expect(contraste(resultado)).toBeGreaterThanOrEqual(4.5);
    expect(resultado).not.toBe('#FBBCD4');
  });

  it('deja en paz un color que ya se lee', () => {
    expect(legibleSobreClaro('#8c2f4d')).toBe('#8c2f4d');
  });

  it('con blanco no se queda dando vueltas', () => {
    expect(contraste(legibleSobreClaro('#ffffff'))).toBeGreaterThanOrEqual(4.5);
  });

  it('lo aplica al color de marca de la tienda', () => {
    const root = document.createElement('div');
    applyBrand(
      { logoUrl: '', primaryColor: '#FBBCD4', surfaceColor: '', inkColor: '', accentColor: '' },
      root,
    );

    const legible = root.style.getPropertyValue('--color-marca-legible');
    expect(legible).not.toBe('');
    expect(contraste(legible)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('applyFuentes', () => {
  it('carga la hoja una sola vez aunque se repita el tema', () => {
    const fuentes = { href: 'https://fuentes.test/archivo.css', cuerpo: 'Archivo', titulo: 'Archivo' };
    applyFuentes(fuentes);
    applyFuentes(fuentes);
    expect(document.querySelectorAll('link[data-tema-fuente]')).toHaveLength(1);
    expect(document.documentElement.style.getPropertyValue('--font-sans')).toBe('Archivo');
  });

  it('no pide una hoja cuando el tema usa fuentes del sistema', () => {
    const antes = document.querySelectorAll('link[data-tema-fuente]').length;
    applyFuentes({ cuerpo: 'system-ui', titulo: 'system-ui' });
    expect(document.querySelectorAll('link[data-tema-fuente]')).toHaveLength(antes);
    expect(document.documentElement.style.getPropertyValue('--font-sans')).toBe('system-ui');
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

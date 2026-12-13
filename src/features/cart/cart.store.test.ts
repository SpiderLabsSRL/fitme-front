import { beforeEach, describe, expect, it } from 'vitest';
import { countItems, lineKey, toQuotePayload, useCart, type CartLine } from './cart.store.js';

const enterizo = {
  variantId: 'v-1',
  quantity: 1,
  productName: 'Enterizo manga cero',
  productSlug: 'enterizo-manga-cero',
  colorName: 'Rojo',
  sizeName: 'S',
  imageUrl: null,
  unitPriceCents: 27000,
};

beforeEach(() => {
  useCart.setState({ lines: [], couponCode: '' });
  localStorage.clear();
});

describe('carrito', () => {
  it('empieza vacío', () => {
    expect(useCart.getState().lines).toEqual([]);
  });

  it('agrega una prenda', () => {
    useCart.getState().addVariant(enterizo);
    expect(useCart.getState().lines).toHaveLength(1);
  });

  it('suma la cantidad al agregar la misma variante otra vez', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().addVariant({ ...enterizo, quantity: 2 });
    expect(useCart.getState().lines[0]?.quantity).toBe(3);
  });

  it('separa dos tallas de la misma prenda', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().addVariant({ ...enterizo, variantId: 'v-2', sizeName: 'M' });
    expect(useCart.getState().lines).toHaveLength(2);
  });

  it('cambia la cantidad de una línea', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().setQuantity('v:v-1', 4);
    expect(useCart.getState().lines[0]?.quantity).toBe(4);
  });

  it('quita la línea cuando la cantidad baja a cero', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().setQuantity('v:v-1', 0);
    expect(useCart.getState().lines).toEqual([]);
  });

  it('no deja pasar de 20 unidades por línea', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().setQuantity('v:v-1', 99);
    expect(useCart.getState().lines[0]?.quantity).toBe(20);
  });

  it('quita una línea', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().remove('v:v-1');
    expect(useCart.getState().lines).toEqual([]);
  });

  it('vacía el carrito y olvida el cupón', () => {
    useCart.getState().addVariant(enterizo);
    useCart.getState().setCoupon('fitme10');
    useCart.getState().clear();
    expect(useCart.getState().lines).toEqual([]);
    expect(useCart.getState().couponCode).toBe('');
  });

  it('guarda el cupón en mayúsculas', () => {
    useCart.getState().setCoupon('  fitme10 ');
    expect(useCart.getState().couponCode).toBe('FITME10');
  });

  it('agrega un conjunto como una línea aparte', () => {
    useCart.getState().addBundle({
      bundleId: 'b-1',
      quantity: 1,
      name: 'Conjunto top + short',
      imageUrl: null,
      priceCents: 30000,
    });
    expect(lineKey(useCart.getState().lines[0]!)).toBe('b:b-1');
  });
});

describe('countItems', () => {
  it('suma las unidades de todas las líneas', () => {
    const lines: CartLine[] = [
      { ...enterizo, kind: 'variant', quantity: 2 },
      { kind: 'bundle', bundleId: 'b-1', quantity: 3, name: 'x', imageUrl: null, priceCents: 1 },
    ];
    expect(countItems(lines)).toBe(5);
  });
});

describe('toQuotePayload', () => {
  it('separa prendas sueltas de conjuntos', () => {
    const lines: CartLine[] = [
      { ...enterizo, kind: 'variant', quantity: 2 },
      { kind: 'bundle', bundleId: 'b-1', quantity: 1, name: 'x', imageUrl: null, priceCents: 1 },
    ];
    expect(toQuotePayload(lines)).toEqual({
      items: [{ variantId: 'v-1', quantity: 2 }],
      bundles: [{ bundleId: 'b-1', quantity: 1 }],
    });
  });
});

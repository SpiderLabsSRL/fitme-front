import { describe, expect, it } from 'vitest';
import { FULFILLMENT_OPTIONS, optionFor } from './fulfillment.js';

describe('opciones de entrega', () => {
  it('ofrece las cuatro formas que maneja la tienda', () => {
    expect(FULFILLMENT_OPTIONS.map((o) => o.value)).toEqual([
      'PICKUP',
      'TRY_ON',
      'CITY_DELIVERY',
      'NATIONAL_SHIPPING',
    ]);
  });

  it('sólo el envío nacional pide departamento', () => {
    const needCity = FULFILLMENT_OPTIONS.filter((o) => o.needsCity).map((o) => o.value);
    expect(needCity).toEqual(['NATIONAL_SHIPPING']);
  });

  it('la entrega en la ciudad pide dirección', () => {
    expect(optionFor('CITY_DELIVERY').needsAddress).toBe(true);
  });

  it('probarse no pide dirección', () => {
    expect(optionFor('TRY_ON').needsAddress).toBe(false);
  });
});

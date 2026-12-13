import { describe, expect, it } from 'vitest';
import { bsToCents, centsToBs } from './ui.js';

describe('bsToCents', () => {
  it('convierte bolivianos enteros', () => {
    expect(bsToCents('270')).toBe(27000);
  });

  it('acepta coma decimal, como se escribe acá', () => {
    expect(bsToCents('270,50')).toBe(27050);
  });

  it('acepta punto decimal', () => {
    expect(bsToCents('270.5')).toBe(27050);
  });

  it('ignora los espacios', () => {
    expect(bsToCents(' 1 200 ')).toBe(120000);
  });

  it('devuelve cero cuando no es un número', () => {
    expect(bsToCents('abc')).toBe(0);
  });
});

describe('centsToBs', () => {
  it('omite los decimales cuando son cero', () => {
    expect(centsToBs(27000)).toBe('270');
  });

  it('muestra los centavos', () => {
    expect(centsToBs(27050)).toBe('270.50');
  });

  it('devuelve vacío cuando no hay monto', () => {
    expect(centsToBs(null)).toBe('');
  });
});

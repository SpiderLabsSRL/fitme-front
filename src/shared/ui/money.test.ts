import { describe, expect, it } from 'vitest';
import { formatBs } from './money.js';

describe('formatBs', () => {
  it('omite los decimales cuando son cero', () => {
    expect(formatBs(27000)).toBe('Bs 270');
  });

  it('muestra los centavos cuando existen', () => {
    expect(formatBs(27050)).toBe('Bs 270,50');
  });

  it('agrupa los miles', () => {
    expect(formatBs(123456)).toMatch(/^Bs 1.234,56$/);
  });

  it('marca los negativos', () => {
    expect(formatBs(-4000)).toBe('-Bs 40');
  });
});

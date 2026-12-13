import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Price } from './Price.js';

describe('Price', () => {
  it('muestra un solo precio cuando no hay descuento', () => {
    render(<Price baseCents={27000} finalCents={27000} />);
    expect(screen.getByText('Bs 270')).toBeInTheDocument();
    expect(screen.queryByText(/Ahorrás/)).not.toBeInTheDocument();
  });

  it('tacha el precio anterior cuando hay descuento', () => {
    render(<Price baseCents={27000} finalCents={24300} />);
    expect(screen.getByText('Bs 243')).toBeInTheDocument();
    expect(screen.getByText('Bs 270')).toBeInTheDocument();
  });

  it('dice cuánto se ahorra en bolivianos', () => {
    render(<Price baseCents={27000} finalCents={24300} />);
    expect(screen.getByText('Ahorrás Bs 27')).toBeInTheDocument();
  });
});

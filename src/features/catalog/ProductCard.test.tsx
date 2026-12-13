import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { ProductCard } from './ProductCard.js';
import { renderWithProviders } from '@/test/render.js';
import { aProduct } from '@/test/factories.js';

describe('ProductCard', () => {
  it('muestra el nombre y el precio', () => {
    renderWithProviders(<ProductCard product={aProduct()} />);
    expect(screen.getByText('Enterizo manga cero')).toBeInTheDocument();
    expect(screen.getByText('Bs 270')).toBeInTheDocument();
  });

  it('lleva a la ficha de la prenda', () => {
    renderWithProviders(<ProductCard product={aProduct()} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/prenda/enterizo-manga-cero');
  });

  it('muestra el ahorro en bolivianos, no en porcentaje', () => {
    const product = aProduct({ fromPriceCents: 22950, maxSavingsCents: 4050 });
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByText('Ahorrás Bs 40,50')).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it('marca la prenda agotada sin esconderla', () => {
    renderWithProviders(<ProductCard product={aProduct({ isSoldOut: true })} />);
    expect(screen.getByText('AGOTADO')).toBeInTheDocument();
    expect(screen.getByText('Enterizo manga cero')).toBeInTheDocument();
  });

  it('lista las tallas disponibles', () => {
    const product = aProduct({
      sizes: [
        { id: 's', name: 'S', available: 2 },
        { id: 'm', name: 'M', available: 0 },
      ],
    });
    renderWithProviders(<ProductCard product={product} />);
    expect(screen.getByText('S · M')).toBeInTheDocument();
  });
});

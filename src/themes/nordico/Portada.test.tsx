import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render.js';
import { aProduct, anImage } from '@/test/factories.js';
import { tema } from './index.js';
import type { StoreInfo } from '@/shared/api/types.js';

const tienda: StoreInfo = {
  name: 'FITMÉ',
  slug: 'fitme',
  theme: 'nordico',
  hasBundles: true,
  whatsapp: '59170000000',
  aboutText: '',
  instagram: '',
  facebook: '',
  tiktok: '',
  addressText: '',
  shippingNote: '',
  brand: { logoUrl: '', primaryColor: '', surfaceColor: '', inkColor: '', accentColor: '' },
};

const { Portada } = tema;

/** La banda a sangre: el recuadro de 16/9 al que se recorta la foto. */
const BANDA = '.aspect-\\[16\\/9\\]';

function portadaCon(medidas: { width: number; height: number }) {
  const destacada = aProduct({ images: [anImage(medidas)] });
  const { container } = renderWithProviders(
    <Portada nombre="FITMÉ" tienda={tienda} destacada={destacada} />,
    '/',
    tema,
  );
  return { foto: screen.getByAltText('Enterizo manga cero de frente'), container };
}

describe('portada del tema nórdico', () => {
  it('lleva una foto apaisada a la banda a sangre', () => {
    const { foto, container } = portadaCon({ width: 1600, height: 900 });
    expect(container.querySelector(BANDA)).not.toBeNull();
    expect(foto).toHaveAttribute('src', 'https://cdn.example/full.webp');
  });

  // El recorte a 16/9 de una foto de estudio dejaría a la vista una franja
  // del medio: la prenda entera se perdería. Por eso una foto vertical no
  // entra en la banda, sino que se muestra al lado del logotipo.
  it('deja una foto vertical fuera de la banda, para no recortarla', () => {
    const { foto, container } = portadaCon({ width: 800, height: 1000 });
    expect(container.querySelector(BANDA)).toBeNull();
    expect(foto).toHaveAttribute('width', '800');
    expect(foto).toHaveAttribute('height', '1000');
  });
});

import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render.js';
import { aProduct, anImage } from '@/test/factories.js';
import { tema } from './index.js';

const { Portada } = tema;

const BANDA = '.aspect-\\[4\\/5\\]';

/**
 * Lo contrario del nórdico, y a propósito: allá una foto vertical se muestra
 * entera para no recortar la prenda; acá la portada es un cartel y la foto
 * va a sangre siempre. Si alguien unifica los dos comportamientos, una de
 * las dos pruebas tiene que fallar.
 */
describe('la portada de vitrina', () => {
  it('manda cualquier foto a la banda a sangre, también una vertical', () => {
    const destacada = aProduct({ images: [anImage()] });
    const { container } = renderWithProviders(
      <Portada nombre="FITMÉ" tienda={undefined} destacada={destacada} />,
      '/',
      tema,
    );

    expect(container.querySelector(BANDA)).not.toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://cdn.example/full.webp');
    expect(screen.getByRole('heading', { name: 'FITMÉ' })).toBeInTheDocument();
  });

  it('sin fotos todavía, el nombre sostiene la portada solo', () => {
    const { container } = renderWithProviders(
      <Portada nombre="FITMÉ" tienda={undefined} destacada={undefined} />,
      '/',
      tema,
    );

    expect(container.querySelector(BANDA)).toBeNull();
    expect(screen.getByRole('heading', { name: 'FITMÉ' })).toBeInTheDocument();
    expect(screen.getByText('Envíos a todo el país')).toBeInTheDocument();
  });
});

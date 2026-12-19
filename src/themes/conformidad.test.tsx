import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/render.js';
import { aProduct, aVariant, anImage } from '@/test/factories.js';
import { CATALOGO_DE_TEMAS } from './registry.js';
import { tema as nordico } from './nordico/index.js';
import { tema as vitrina } from './vitrina/index.js';
import type { Tema } from './contract.js';
import type { StoreInfo } from '@/shared/api/types.js';

/**
 * La misma prueba contra todos los temas.
 *
 * Es lo que hace que agregar un tema no multiplique la suite: un tema decide
 * cómo se ve la tienda, pero no puede cambiar lo que la tienda hace. El que
 * no pasa esto, no se publica.
 */
const TEMAS: Tema[] = [nordico, vitrina];

const HEX = /^#[0-9a-fA-F]{6}$/;

const tienda: StoreInfo = {
  name: 'FITMÉ',
  slug: 'fitme',
  theme: 'nordico',
  hasBundles: true,
  whatsapp: '59170000000',
  aboutText: '',
  instagram: 'https://instagram.com/fitme',
  facebook: '',
  tiktok: '',
  addressText: 'Cochabamba, Bolivia',
  shippingNote: 'Envíos a todo el país.',
  brand: {
    logoUrl: '',
    primaryColor: '',
    surfaceColor: '',
    inkColor: '',
    accentColor: '',
  },
};

const NAV = [
  { to: '/', label: 'Catálogo', end: true },
  { to: '/conjuntos', label: 'Conjuntos', end: false },
];

describe.each(TEMAS.map((tema) => [tema.slug, tema] as const))('tema %s', (_slug, tema) => {
  const { Layout, Portada, Filtros, Grilla, Tarjeta, Ficha, Estado } = tema;

  describe('identidad', () => {
    it('se anuncia igual que en la lista del panel', () => {
      const enElPanel = CATALOGO_DE_TEMAS.find((opcion) => opcion.slug === tema.slug);
      expect(enElPanel).toBeDefined();
      expect(enElPanel?.nombre).toBe(tema.nombre);
      expect(enElPanel?.descripcion).toBe(tema.descripcion);
    });

    it('trae una paleta completa y usable', () => {
      expect(tema.tokens.primaryColor).toMatch(HEX);
      expect(tema.tokens.surfaceColor).toMatch(HEX);
      expect(tema.tokens.inkColor).toMatch(HEX);
      expect(tema.tokens.accentColor).toMatch(HEX);
      expect(tema.fuentes.cuerpo).not.toBe('');
      expect(tema.fuentes.titulo).not.toBe('');
    });
  });

  describe('marco', () => {
    it('muestra el nombre de la tienda, la navegación y el contenido', () => {
      renderWithProviders(
        <Layout nombre="FITMÉ" tienda={tienda} nav={NAV} prendasEnCarrito={0}>
          <p>Las prendas</p>
        </Layout>,
        '/',
        tema,
      );

      expect(screen.getAllByText('FITMÉ').length).toBeGreaterThan(0);
      expect(screen.getAllByRole('link', { name: 'Conjuntos' }).length).toBeGreaterThan(0);
      expect(screen.getByText('Las prendas')).toBeInTheDocument();
    });

    it('lleva al carrito y dice cuántas prendas hay', () => {
      renderWithProviders(
        <Layout nombre="FITMÉ" tienda={tienda} nav={NAV} prendasEnCarrito={3}>
          <p>x</p>
        </Layout>,
        '/',
        tema,
      );

      const carrito = screen.getByRole('link', { name: /carrito, 3 prendas/i });
      expect(carrito).toHaveAttribute('href', '/carrito');
      expect(carrito).toHaveTextContent('3');
    });
  });

  describe('portada', () => {
    it('muestra el nombre de la tienda aunque todavía no haya fotos', () => {
      renderWithProviders(
        <Portada nombre="FITMÉ" tienda={tienda} destacada={undefined} />,
        '/',
        tema,
      );
      expect(screen.getByRole('heading', { name: 'FITMÉ' })).toBeInTheDocument();
    });

    // Qué hace cada tema con la foto es suyo: `nordico` decide el maquetado
    // según la proporción, `vitrina` la manda a sangre. Acá sólo se exige
    // que ninguno se rompa al recibirla; el resto se prueba al lado suyo.
    it('aguanta una prenda destacada con foto', () => {
      const destacada = aProduct({ images: [anImage()] });
      renderWithProviders(
        <Portada nombre="FITMÉ" tienda={tienda} destacada={destacada} />,
        '/',
        tema,
      );
      expect(screen.getByRole('heading', { name: 'FITMÉ' })).toBeInTheDocument();
    });
  });

  describe('filtros', () => {
    const props = {
      categorias: [{ id: 'c-1', name: 'Enterizos', slug: 'enterizos' }],
      categoria: undefined,
      busqueda: undefined,
      soloDescuento: false,
    };

    it('avisa qué categoría se eligió', async () => {
      const onCategoria = vi.fn();
      renderWithProviders(
        <Filtros
          {...props}
          onCategoria={onCategoria}
          onBusqueda={vi.fn()}
          onSoloDescuento={vi.fn()}
        />,
        '/',
        tema,
      );

      await userEvent.click(screen.getByRole('button', { name: 'Enterizos' }));
      expect(onCategoria).toHaveBeenCalledWith('enterizos');
    });

    it('vuelve a todo el catálogo', async () => {
      const onCategoria = vi.fn();
      renderWithProviders(
        <Filtros
          {...props}
          categoria="enterizos"
          onCategoria={onCategoria}
          onBusqueda={vi.fn()}
          onSoloDescuento={vi.fn()}
        />,
        '/',
        tema,
      );

      await userEvent.click(screen.getByRole('button', { name: 'Todo' }));
      expect(onCategoria).toHaveBeenCalledWith(null);
    });

    it('avisa lo que se busca y cuándo se quiere sólo descuento', async () => {
      const onBusqueda = vi.fn();
      const onSoloDescuento = vi.fn();
      renderWithProviders(
        <Filtros
          {...props}
          onCategoria={vi.fn()}
          onBusqueda={onBusqueda}
          onSoloDescuento={onSoloDescuento}
        />,
        '/',
        tema,
      );

      await userEvent.type(screen.getByRole('searchbox', { name: /buscar/i }), 'top');
      expect(onBusqueda).toHaveBeenCalled();

      await userEvent.click(screen.getByRole('checkbox', { name: /descuento/i }));
      expect(onSoloDescuento).toHaveBeenCalledWith(true);
    });
  });

  describe('tarjeta', () => {
    it('muestra la prenda, su precio y lleva a su ficha', () => {
      renderWithProviders(<Tarjeta prenda={aProduct()} />, '/', tema);

      const enlace = screen.getByRole('link');
      expect(enlace).toHaveAttribute('href', '/prenda/enterizo-manga-cero');
      expect(within(enlace).getByText('Enterizo manga cero')).toBeInTheDocument();
      expect(within(enlace).getByText('Bs 270')).toBeInTheDocument();
    });

    it('muestra el precio anterior cuando hay descuento', () => {
      renderWithProviders(
        <Tarjeta prenda={aProduct({ fromPriceCents: 21600, fromBasePriceCents: 27000 })} />,
        '/',
        tema,
      );

      expect(screen.getByText('Bs 216')).toBeInTheDocument();
      expect(screen.getByText('Bs 270')).toBeInTheDocument();
    });

    it('avisa cuando la prenda está agotada', () => {
      renderWithProviders(<Tarjeta prenda={aProduct({ isSoldOut: true })} />, '/', tema);
      expect(screen.getByText('AGOTADO')).toBeInTheDocument();
    });
  });

  describe('grilla', () => {
    it('muestra una tarjeta por prenda', () => {
      const prendas = [aProduct(), aProduct({ id: 'p-2', slug: 'top', name: 'Top corto' })];
      renderWithProviders(
        <Grilla prendas={prendas} cargando={false} error={false} vacio={null} />,
        '/',
        tema,
      );

      expect(screen.getByText('Enterizo manga cero')).toBeInTheDocument();
      expect(screen.getByText('Top corto')).toBeInTheDocument();
    });

    it('distingue una tienda vacía de un filtro sin resultados', () => {
      const vacia = renderWithProviders(
        <Grilla prendas={[]} cargando={false} error={false} vacio="sin-prendas" />,
        '/',
        tema,
      );
      expect(screen.getByText(/todavía no hay prendas/i)).toBeInTheDocument();
      vacia.unmount();

      renderWithProviders(
        <Grilla prendas={[]} cargando={false} error={false} vacio="sin-resultados" />,
        '/',
        tema,
      );
      expect(screen.getByText(/no hay prendas con ese filtro/i)).toBeInTheDocument();
    });

    it('anuncia el error a quien no ve la pantalla', () => {
      renderWithProviders(
        <Grilla prendas={[]} cargando={false} error vacio={null} />,
        '/',
        tema,
      );
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('ficha', () => {
    const rojoS = aVariant();
    const rojoM = aVariant({ id: 'v-rojo-m', sizeId: 'siz-m', sizeName: 'M', available: 0, availability: 'AGOTADO' });
    const prenda = aProduct({
      variants: [rojoS, rojoM],
      sizes: [
        { id: 'siz-s', name: 'S', available: 5 },
        { id: 'siz-m', name: 'M', available: 0 },
      ],
    });

    const base = {
      prenda,
      galeria: [],
      fotoActiva: 0,
      onFoto: vi.fn(),
      colorId: 'col-rojo',
      onColor: vi.fn(),
      tallas: [rojoS, rojoM],
      agregada: false,
    };

    it('no deja agregar hasta que haya una variante elegida', () => {
      renderWithProviders(
        <Ficha {...base} tallaId={null} variante={null} onTalla={vi.fn()} onAgregar={vi.fn()} />,
        '/',
        tema,
      );

      const boton = screen.getByRole('button', { name: /elegí color y talla/i });
      expect(boton).toBeDisabled();
    });

    it('agrega la variante elegida', async () => {
      const onAgregar = vi.fn();
      renderWithProviders(
        <Ficha
          {...base}
          tallaId="siz-s"
          variante={rojoS}
          onTalla={vi.fn()}
          onAgregar={onAgregar}
        />,
        '/',
        tema,
      );

      await userEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }));
      expect(onAgregar).toHaveBeenCalledOnce();
    });

    it('avisa qué talla se eligió', async () => {
      const onTalla = vi.fn();
      renderWithProviders(
        <Ficha {...base} tallaId={null} variante={null} onTalla={onTalla} onAgregar={vi.fn()} />,
        '/',
        tema,
      );

      await userEvent.click(screen.getByRole('button', { name: 'S' }));
      expect(onTalla).toHaveBeenCalledWith('siz-s');
    });

    it('no deja elegir una talla agotada', () => {
      renderWithProviders(
        <Ficha {...base} tallaId={null} variante={null} onTalla={vi.fn()} onAgregar={vi.fn()} />,
        '/',
        tema,
      );

      expect(screen.getByRole('button', { name: 'M' })).toBeDisabled();
    });

    it('muestra el ahorro cuando la variante tiene descuento', () => {
      const rebajada = aVariant({ basePriceCents: 27000, finalPriceCents: 21600 });
      renderWithProviders(
        <Ficha
          {...base}
          tallaId="siz-s"
          variante={rebajada}
          onTalla={vi.fn()}
          onAgregar={vi.fn()}
        />,
        '/',
        tema,
      );

      expect(screen.getByText('Bs 216')).toBeInTheDocument();
      expect(screen.getByText(/ahorrás bs 54/i)).toBeInTheDocument();
    });
  });

  describe('estado', () => {
    it('anuncia el error a quien no ve la pantalla', () => {
      renderWithProviders(<Estado tono="error" titulo="No pudimos cargar" />, '/', tema);
      expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar');
    });

    it('un vacío invita a hacer algo', () => {
      renderWithProviders(
        <Estado tono="vacio" titulo="Tu carrito está vacío" detalle="Elegí tus prendas." />,
        '/',
        tema,
      );
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
      expect(screen.getByText('Elegí tus prendas.')).toBeInTheDocument();
    });
  });
});

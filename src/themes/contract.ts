import type { ComponentType, ReactNode } from 'react';
import type {
  ProductImage,
  PublicProduct,
  PublicVariant,
  StoreBrand,
  StoreInfo,
} from '@/shared/api/types.js';

/**
 * El contrato de un tema.
 *
 * Un tema cambia cómo se ve la tienda, nunca qué hace. Las pantallas traen
 * los datos, guardan el estado y exponen las acciones; el tema recibe todo
 * eso y decide el maquetado. Por eso ningún slot agrega al carrito ni llama
 * a la API: recibe `onAgregar` y lo dispara.
 *
 * Son siete piezas, las que llevan la identidad. El carrito, el checkout,
 * el seguimiento y Nosotros son comunes a todos los temas y se pintan con
 * los tokens: son pantallas de trámite, y duplicarlas sólo multiplicaría
 * los errores.
 */

export interface NavItem {
  to: string;
  label: string;
  end: boolean;
}

export interface Categoria {
  id: string;
  name: string;
  slug: string;
}

export interface LayoutProps {
  /** El nombre de la tienda, ya resuelto: nunca llega vacío. */
  nombre: string;
  tienda: StoreInfo | undefined;
  nav: NavItem[];
  prendasEnCarrito: number;
  children: ReactNode;
}

export interface PortadaProps {
  nombre: string;
  tienda: StoreInfo | undefined;
  /** La primera prenda del catálogo, por si el tema quiere una foto grande. */
  destacada: PublicProduct | undefined;
}

export interface FiltrosProps {
  categorias: Categoria[];
  categoria: string | undefined;
  busqueda: string | undefined;
  soloDescuento: boolean;
  onCategoria: (slug: string | null) => void;
  onBusqueda: (texto: string | null) => void;
  onSoloDescuento: (valor: boolean) => void;
}

/** Por qué no hay nada que mostrar en la grilla. */
export type MotivoVacio = 'sin-prendas' | 'sin-resultados';

export interface GrillaProps {
  prendas: PublicProduct[];
  cargando: boolean;
  error: boolean;
  /** Sólo cuando no hay prendas; dice si el filtro tiene la culpa. */
  vacio: MotivoVacio | null;
}

export interface TarjetaProps {
  prenda: PublicProduct;
}

export interface FichaProps {
  prenda: PublicProduct;
  /** Las fotos del color elegido, o todas si ese color no tiene propias. */
  galeria: ProductImage[];
  fotoActiva: number;
  onFoto: (indice: number) => void;
  colorId: string | null;
  onColor: (id: string) => void;
  tallaId: string | null;
  onTalla: (id: string) => void;
  /** Las variantes del color elegido, en orden de talla. */
  tallas: PublicVariant[];
  /** La variante elegida, o null mientras falte color o talla. */
  variante: PublicVariant | null;
  agregada: boolean;
  onAgregar: () => void;
}

export type TonoEstado = 'cargando' | 'vacio' | 'error';

export interface EstadoProps {
  tono: TonoEstado;
  titulo: string;
  detalle?: string;
  accion?: ReactNode;
}

export interface FuentesTema {
  /** La hoja de Google Fonts que hace falta cargar, si hace falta alguna. */
  href?: string;
  cuerpo: string;
  titulo: string;
}

export interface Tema {
  slug: string;
  nombre: string;
  /** Una línea para que quien elige el tema en el panel sepa qué está eligiendo. */
  descripcion: string;
  /** Los colores con los que arranca; la tienda puede pisarlos desde el panel. */
  tokens: StoreBrand;
  fuentes: FuentesTema;
  Layout: ComponentType<LayoutProps>;
  Portada: ComponentType<PortadaProps>;
  Filtros: ComponentType<FiltrosProps>;
  Grilla: ComponentType<GrillaProps>;
  Tarjeta: ComponentType<TarjetaProps>;
  Ficha: ComponentType<FichaProps>;
  Estado: ComponentType<EstadoProps>;
}

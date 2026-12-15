import { Layout } from './Layout.js';
import { Portada } from './Portada.js';
import { Filtros } from './Filtros.js';
import { Grilla } from './Grilla.js';
import { Tarjeta } from './Tarjeta.js';
import { Ficha } from './Ficha.js';
import { Estado } from './Estado.js';
import type { Tema } from '../contract.js';

/**
 * Nórdico — papel, tinta y una sola fotografía.
 *
 * Todo se apoya en un mismo tono de papel: no hay cajas, no hay sombras, no
 * hay esquinas redondeadas. Lo único fuerte es el logotipo apoyado sobre la
 * foto de portada; de ahí para abajo manda el aire. El rosa de la marca no
 * estructura nada, sólo aparece donde hay un ahorro que mostrar.
 */
export const tema: Tema = {
  slug: 'nordico',
  nombre: 'Nórdico',
  descripcion: 'Papel claro, foto grande de portada y grilla pareja. Sereno y de revista.',
  tokens: {
    logoUrl: '',
    primaryColor: '#E9BFC9',
    surfaceColor: '#EDECE6',
    inkColor: '#15150F',
    accentColor: '#9E2F46',
  },
  fuentes: {
    href: 'https://fonts.googleapis.com/css2?family=Archivo:wght@300;400;500;600;800&display=swap',
    cuerpo: "'Archivo', ui-sans-serif, system-ui, sans-serif",
    titulo: "'Archivo', ui-sans-serif, system-ui, sans-serif",
  },
  Layout,
  Portada,
  Filtros,
  Grilla,
  Tarjeta,
  Ficha,
  Estado,
};

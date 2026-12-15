import { Layout } from './Layout.js';
import { Portada } from './Portada.js';
import { Filtros } from './Filtros.js';
import { Grilla } from './Grilla.js';
import { Tarjeta } from './Tarjeta.js';
import { Ficha } from './Ficha.js';
import { Estado } from './Estado.js';
import type { Tema } from '../contract.js';

/**
 * Catálogo — el tema que nació con FITMÉ.
 *
 * Papel mantequilla, tinta cacao, el print de leopardo entrando cortado por
 * el borde y las prendas recortadas sobre un lienzo oscuro. Es una revista
 * de temporada más que una vidriera.
 */
export const tema: Tema = {
  slug: 'catalogo',
  nombre: 'Catálogo',
  descripcion: 'Papel mantequilla, animal print y las prendas sobre fondo oscuro.',
  tokens: {
    logoUrl: '',
    primaryColor: '#FBBCD4',
    surfaceColor: '#FFF9C7',
    inkColor: '#46251B',
    accentColor: '#8C2F4D',
  },
  fuentes: {
    href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap',
    cuerpo: "'Poppins', ui-sans-serif, system-ui, sans-serif",
    titulo: "'Poppins', ui-sans-serif, system-ui, sans-serif",
  },
  Layout,
  Portada,
  Filtros,
  Grilla,
  Tarjeta,
  Ficha,
  Estado,
};

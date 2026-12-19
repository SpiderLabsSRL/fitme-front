import { Layout } from './Layout.js';
import { Portada } from './Portada.js';
import { Filtros } from './Filtros.js';
import { Grilla } from './Grilla.js';
import { Tarjeta } from './Tarjeta.js';
import { Ficha } from './Ficha.js';
import { Estado } from './Estado.js';
import type { Tema } from '../contract.js';

/**
 * Vitrina — blanco, negro y la foto a sangre.
 *
 * Una tienda de centro comercial: el nombre en mayúsculas anchas al medio,
 * una portada que ocupa la pantalla, y las prendas pegadas una contra otra
 * sin un hilo de aire entre ellas. Todo el texto chico va en versalitas muy
 * espaciadas, y el único color aparece donde hay plata de por medio: el
 * precio rebajado y el cartel de rebaja.
 *
 * Es el reverso del nórdico. Allá el aire es el lujo y la grilla respira;
 * acá la densidad es el argumento y la página grita.
 */
export const tema: Tema = {
  slug: 'vitrina',
  nombre: 'Vitrina',
  descripcion: 'Blanco y negro, foto de portada a sangre y grilla sin aire. Comercial y directo.',
  tokens: {
    logoUrl: '',
    // Blanco de papel, tinta casi negra y un rojo de liquidación. El negro
    // en `primaryColor` es deliberado: hace que el nombre sobre la foto se
    // pinte en blanco, que es como tiene que leerse en una portada oscura.
    primaryColor: '#111111',
    surfaceColor: '#FFFFFF',
    inkColor: '#141414',
    accentColor: '#E4002B',
  },
  fuentes: {
    // Archivo variable, con el eje de ancho: lo que permite el logotipo
    // estirado en mayúsculas sin recurrir a una segunda familia.
    href: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,300..800&display=swap',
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

import type { FuentesTema } from './contract.js';
import type { StoreBrand } from '@/shared/api/types.js';

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Qué tan claro es un color, de 0 a 1 (luminancia relativa de sRGB).
 *
 * Hace falta porque un tema no sabe de antemano con qué color de marca lo
 * van a pintar: el rosa de una tienda y el verde botella de otra no se
 * pueden tratar igual sobre un fondo oscuro.
 */
export function luminancia(hex: string): number {
  if (!HEX.test(hex)) return 0;
  const canales = [1, 3, 5]
    .map((inicio) => Number.parseInt(hex.slice(inicio, inicio + 2), 16) / 255)
    .map((canal) => (canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4));
  const [r = 0, g = 0, b = 0] = canales;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Debajo de esto, un color no se lee sobre una sombra oscura. */
const CLARO_SUFICIENTE = 0.4;

/**
 * Lo más claro que puede ser un color y seguir leyéndose sobre papel blanco:
 * la luminancia que da 4.5 a 1 de contraste, que es el mínimo para texto.
 */
const OSCURO_SUFICIENTE = 1.05 / 4.5 - 0.05;

/**
 * El color de marca, oscurecido lo necesario para leerse sobre claro.
 *
 * El panel es una herramienta y vive sobre blanco. Un rosa pastel ahí no se
 * lee, y cambiarlo por negro sería borrar la marca justo donde se la quiere
 * mostrar, así que en vez de reemplazarlo se lo baja de tono: sigue siendo
 * el color de la tienda, un poco más hondo.
 */
export function legibleSobreClaro(hex: string): string {
  let color = hex;
  // Cada paso oscurece un 15%; con doce alcanza para llegar desde el blanco.
  for (let paso = 0; paso < 12 && luminancia(color) > OSCURO_SUFICIENTE; paso += 1) {
    color = shade(color, 0.85);
  }
  return color;
}

/**
 * Aclara u oscurece un color.
 *
 * El tema tiene pares —rosa y rosa fuerte, cacao y cacao suave— que una
 * tienda no debería tener que elegir de a uno. Con cuatro colores alcanza:
 * los tonos de apoyo salen de acá.
 */
export function shade(hex: string, factor: number): string {
  if (!HEX.test(hex)) return hex;
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
  const moved = channels.map((value) =>
    Math.max(0, Math.min(255, Math.round(factor >= 1 ? value + (255 - value) * (factor - 1) : value * factor))),
  );
  return `#${moved.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** Qué variable del tema pisa cada color de la tienda, y sus tonos de apoyo. */
const PALETTE: {
  key: keyof Omit<StoreBrand, 'logoUrl'>;
  variable: string;
  companion?: { variable: string; factor: number };
}[] = [
  {
    key: 'primaryColor',
    variable: '--color-pink',
    companion: { variable: '--color-pink-deep', factor: 0.88 },
  },
  {
    key: 'surfaceColor',
    variable: '--color-butter',
    companion: { variable: '--color-butter-deep', factor: 0.95 },
  },
  {
    key: 'inkColor',
    variable: '--color-cocoa',
    companion: { variable: '--color-cocoa-soft', factor: 1.15 },
  },
  { key: 'accentColor', variable: '--color-berry' },
];

/**
 * Pinta la página con los colores de la tienda.
 *
 * Un solo despliegue del front sirve a todas: los tokens de Tailwind quedan
 * como valores por defecto y cada tienda los pisa en `:root`. Un color
 * inválido se ignora en vez de romper la página.
 */
export function applyBrand(brand: StoreBrand | undefined, root = document.documentElement): void {
  if (!brand) return;
  for (const entry of PALETTE) {
    const value = brand[entry.key];
    if (typeof value !== 'string' || !HEX.test(value)) continue;
    const color = value.toLowerCase();
    root.style.setProperty(entry.variable, color);
    if (entry.companion) {
      root.style.setProperty(entry.companion.variable, shade(color, entry.companion.factor));
    }
    if (entry.key === 'primaryColor') {
      // Para ponerla sobre papel claro —el panel— sin que se desvanezca.
      root.style.setProperty('--color-marca-legible', legibleSobreClaro(color));
      // Para poner la marca encima de una fotografía: si su color es oscuro
      // se perdería contra la sombra, así que ahí manda el blanco.
      root.style.setProperty(
        '--color-marca-sobre-foto',
        luminancia(color) >= CLARO_SUFICIENTE ? color : '#ffffff',
      );
    }
  }
}

/**
 * Carga la tipografía del tema y la deja en las variables del tema.
 *
 * El `<link>` se agrega una sola vez por hoja: cambiar de tema en la misma
 * pestaña no debería ir apilando hojas de Google Fonts.
 */
export function applyFuentes(fuentes: FuentesTema, documento = document): void {
  if (fuentes.href && !documento.querySelector(`link[data-tema-fuente="${fuentes.href}"]`)) {
    const link = documento.createElement('link');
    link.rel = 'stylesheet';
    link.href = fuentes.href;
    link.setAttribute('data-tema-fuente', fuentes.href);
    documento.head.append(link);
  }
  const root = documento.documentElement;
  root.style.setProperty('--font-sans', fuentes.cuerpo);
  root.style.setProperty('--font-display', fuentes.titulo);
}

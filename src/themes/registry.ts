import type { Tema } from './contract.js';

/**
 * Los temas de la casa.
 *
 * Se cargan a pedido: una tienda baja el suyo y nada más, así que sumar un
 * tema no le pesa a las demás. Agregar uno es agregar una línea acá y una
 * carpeta que cumpla el contrato.
 */
const TEMAS: Record<string, () => Promise<{ tema: Tema }>> = {
  nordico: () => import('./nordico/index.js'),
  catalogo: () => import('./catalogo/index.js'),
};

export const TEMA_POR_DEFECTO = 'nordico';

/**
 * Los temas tal como se eligen en el panel.
 *
 * Va suelto del módulo de cada tema a propósito: el panel sólo necesita el
 * nombre y una línea, y bajar los componentes de los cinco temas para
 * dibujar una lista sería absurdo. La suite de conformidad comprueba que
 * esta lista y los temas digan lo mismo.
 */
export const CATALOGO_DE_TEMAS = [
  {
    slug: 'nordico',
    nombre: 'Nórdico',
    descripcion: 'Papel claro, foto grande de portada y grilla pareja. Sereno y de revista.',
  },
  {
    slug: 'catalogo',
    nombre: 'Catálogo',
    descripcion: 'Papel mantequilla, animal print y las prendas sobre fondo oscuro.',
  },
] as const;

export const SLUGS_DE_TEMA = Object.keys(TEMAS);

export function esTemaConocido(slug: string | undefined | null): boolean {
  return typeof slug === 'string' && slug in TEMAS;
}

/** Trae el tema pedido; si no existe, el de la casa, para no dejar la tienda en blanco. */
export async function cargarTema(slug: string | undefined | null): Promise<Tema> {
  const cargar = TEMAS[slug ?? ''] ?? TEMAS[TEMA_POR_DEFECTO];
  const modulo = await (cargar as () => Promise<{ tema: Tema }>)();
  return modulo.tema;
}

import { useEffect } from 'react';
import { cargarTema } from './registry.js';
import { applyBrand } from './tokens.js';
import type { StoreInfo } from '@/shared/api/types.js';

/**
 * Pinta la página con los colores de la tienda, sin su maquetado.
 *
 * El panel vivía fuera del `TemaProvider`, que es quien aplicaba la paleta,
 * así que mostraba los colores de fábrica —los de FITMÉ— en todas las
 * tiendas. Esto le da la paleta sin darle el tema: el panel es una
 * herramienta de trabajo, no la vidriera, y su maquetado es el mismo para
 * todos. La tipografía tampoco viaja: una letra decorativa en una tabla de
 * inventario se paga caro.
 *
 * El orden es el mismo que en la tienda: primero los colores del tema y
 * encima los de la tienda, que mandan. Así una tienda que sólo eligió su
 * color principal conserva el resto de la paleta de su tema.
 */
export function useColoresDeTienda(tienda: StoreInfo | undefined): void {
  const slug = tienda?.theme;
  const brand = tienda?.brand;

  useEffect(() => {
    let vigente = true;
    void cargarTema(slug).then((tema) => {
      if (!vigente) return;
      applyBrand(tema.tokens);
      applyBrand(brand);
    });
    return () => {
      vigente = false;
    };
  }, [slug, brand]);
}

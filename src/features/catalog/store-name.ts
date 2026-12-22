import { useEffect } from 'react';
import { useStoreInfo } from './catalog.api.js';

/**
 * Cómo se llama la tienda que está usando la página, sea la vidriera o el
 * panel. Todo lo que muestre un nombre sale de acá.
 *
 * Mientras no se sabe, dice "Tienda". Es a propósito: el valor por defecto
 * de antes era "FITMÉ", así que quien entraba a otra tienda veía el nombre
 * de la primera tienda de la plataforma por un instante. Un nombre genérico
 * no le sirve a nadie, pero tampoco le miente a nadie.
 */
export const NOMBRE_PROVISORIO = 'Tienda';

export function useNombreDeTienda(): string {
  const { data: tienda } = useStoreInfo();
  return tienda?.name?.trim() || NOMBRE_PROVISORIO;
}

/**
 * Deja el nombre de la tienda en la pestaña.
 *
 * El `<title>` del HTML no puede saber de qué tienda es —un solo archivo
 * sirve a todas— así que arranca neutro y lo completa la página.
 */
export function useTituloDeTienda(sufijo?: string): void {
  const nombre = useNombreDeTienda();

  useEffect(() => {
    if (nombre === NOMBRE_PROVISORIO) return;
    document.title = sufijo ? `${nombre} · ${sufijo}` : nombre;
  }, [nombre, sufijo]);
}

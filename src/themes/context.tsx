import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { cargarTema } from './registry.js';
import { applyBrand, applyFuentes } from './tokens.js';
import type { Tema } from './contract.js';
import type { StoreInfo } from '@/shared/api/types.js';

export const TemaContext = createContext<Tema | null>(null);

export function useTema(): Tema {
  const tema = useContext(TemaContext);
  if (!tema) throw new Error('Falta el TemaProvider arriba de esta pantalla');
  return tema;
}

/**
 * Carga el tema de la tienda y pinta la página con él.
 *
 * El orden importa: primero los tokens del tema, después los de la tienda,
 * que son los que mandan. Así una tienda que sólo cambió el color principal
 * se queda con el resto de la paleta del tema en vez de volver a los valores
 * de fábrica.
 *
 * Mientras el tema viaja no se dibuja nada: cualquier cosa que pusiéramos
 * ahí tendría que tener un diseño propio, y sería el de ningún tema.
 */
export function TemaProvider({
  tienda,
  children,
}: {
  tienda: StoreInfo | undefined;
  children: ReactNode;
}) {
  const slug = tienda?.theme;
  const [tema, setTema] = useState<Tema | null>(null);

  useEffect(() => {
    let vigente = true;
    void cargarTema(slug).then((cargado) => {
      if (vigente) setTema(cargado);
    });
    return () => {
      vigente = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!tema) return;
    applyFuentes(tema.fuentes);
    applyBrand(tema.tokens);
    applyBrand(tienda?.brand);
  }, [tema, tienda?.brand]);

  if (!tema) return null;
  return <TemaContext.Provider value={tema}>{children}</TemaContext.Provider>;
}

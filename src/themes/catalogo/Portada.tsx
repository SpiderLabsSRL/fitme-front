import type { PortadaProps } from '../contract.js';

/**
 * El logo gigante y una pregunta: qué estás buscando. Eso es exactamente lo
 * que necesita alguien que entra.
 */
export function Portada({ nombre }: PortadaProps) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-2 pt-10 sm:px-12 sm:pt-20">
      <h1 className="type-display text-pink-deep">{nombre}</h1>
      <p className="mt-8 text-2xl font-light text-cocoa sm:text-3xl">¿Qué estás buscando?</p>
    </div>
  );
}

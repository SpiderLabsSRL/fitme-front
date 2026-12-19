import type { EstadoProps } from '../contract.js';

/**
 * Centrado y en mayúsculas, como el resto del tema. El error se distingue
 * del vacío por una línea roja arriba: el color sólo aparece cuando algo
 * salió mal o cuando hay un ahorro, nunca de adorno.
 */
export function Estado({ tono, titulo, detalle, accion }: EstadoProps) {
  if (tono === 'cargando') {
    return (
      <p
        role="status"
        className="py-24 text-center text-[0.7rem] uppercase tracking-[0.2em] text-cocoa/55"
      >
        {titulo}
      </p>
    );
  }

  return (
    <div
      role={tono === 'error' ? 'alert' : undefined}
      className={`mx-auto max-w-lg border-t-2 py-14 text-center ${
        tono === 'error' ? 'border-berry' : 'border-cocoa/20'
      }`}
    >
      <h2
        className="font-display text-xl font-bold uppercase leading-tight tracking-[0.08em] text-cocoa sm:text-2xl"
        style={{ fontStretch: '115%' }}
      >
        {titulo}
      </h2>
      {detalle ? <p className="mt-3 text-sm leading-relaxed text-cocoa/70">{detalle}</p> : null}
      {accion ? <div className="mt-8">{accion}</div> : null}
    </div>
  );
}

import type { EstadoProps } from '../contract.js';

/**
 * En papel no hay carteles: hay una línea fina, un título y una salida. El
 * error se distingue del vacío por el color de la línea, no por un ícono.
 */
export function Estado({ tono, titulo, detalle, accion }: EstadoProps) {
  if (tono === 'cargando') {
    return (
      <p role="status" className="py-20 text-sm text-cocoa/60">
        {titulo}
      </p>
    );
  }

  return (
    <div
      role={tono === 'error' ? 'alert' : undefined}
      className={`max-w-lg border-t py-10 ${tono === 'error' ? 'border-berry' : 'border-cocoa/20'}`}
    >
      <h2 className="font-display text-2xl font-semibold tracking-tight text-cocoa">{titulo}</h2>
      {detalle ? <p className="mt-3 text-sm leading-relaxed text-cocoa/75">{detalle}</p> : null}
      {accion ? <div className="mt-7">{accion}</div> : null}
    </div>
  );
}

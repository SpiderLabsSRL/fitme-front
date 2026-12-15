import type { EstadoProps } from '../contract.js';

/** El tema catálogo habla en seco y centrado, como una página impresa. */
export function Estado({ tono, titulo, detalle, accion }: EstadoProps) {
  if (tono === 'cargando') {
    return (
      <div role="status" className="flex items-center gap-3 py-16 text-sm text-cocoa/60">
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-cocoa/25 border-t-cocoa"
        />
        {titulo}
      </div>
    );
  }

  return (
    <div
      role={tono === 'error' ? 'alert' : undefined}
      className="mx-auto max-w-md py-16 text-center"
    >
      <h2 className="type-title">{titulo}</h2>
      {detalle ? <p className="mt-3 text-sm leading-relaxed text-cocoa/70">{detalle}</p> : null}
      {accion ? <div className="mt-6 flex justify-center">{accion}</div> : null}
    </div>
  );
}

import { useTema } from '@/themes/context.js';
import { ButtonLink } from '@/shared/ui/Button.js';

export function NotFoundPage() {
  const { Estado } = useTema();

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:px-12">
      <Estado
        tono="vacio"
        titulo="Esta página no existe"
        detalle="Puede que el enlace esté mal escrito o que la prenda ya no esté en el catálogo."
        accion={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
      />
    </div>
  );
}

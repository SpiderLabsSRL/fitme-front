import { EmptyState } from '@/shared/ui/Feedback.js';
import { ButtonLink } from '@/shared/ui/Button.js';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:px-12">
      <EmptyState
        title="Esta página no existe"
        description="Puede que el enlace esté mal escrito o que la prenda ya no esté en el catálogo."
        action={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
      />
    </div>
  );
}

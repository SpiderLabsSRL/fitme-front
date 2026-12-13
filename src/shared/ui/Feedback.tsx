import type { ReactNode } from 'react';

export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-sm text-cocoa/60">
      <span
        aria-hidden
        className="h-4 w-4 animate-spin rounded-full border-2 border-cocoa/25 border-t-cocoa"
      />
      {label}
    </div>
  );
}

/** Una pantalla vacía es una invitación a hacer algo, no un cartel triste. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h2 className="type-title">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-cocoa/70">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p role="alert" className="border-l-2 border-berry bg-berry/5 px-4 py-3 text-sm text-berry">
      {message}
    </p>
  );
}

import type { PortadaProps } from '../contract.js';

/**
 * Una sola fotografía a sangre y el logotipo apoyado sobre ella, abajo a la
 * izquierda. Es el único momento fuerte de la página: todo lo que sigue es
 * papel y aire, así que es acá donde va el color de la marca.
 *
 * Sobre la foto el logotipo se pinta con ese color, que siempre cae sobre la
 * sombra y por lo tanto siempre se lee. Sin foto cae sobre papel, donde un
 * color claro de marca no tendría contraste, así que ahí va en tinta.
 */
export function Portada({ nombre, destacada }: PortadaProps) {
  const foto = destacada?.images[0];

  if (!foto) {
    return (
      <section className="px-5 pb-12 pt-20 sm:px-10 sm:pb-20 sm:pt-32">
        <h1 className="font-display text-[clamp(3rem,14vw,10rem)] font-extrabold leading-[0.82] tracking-[-0.055em] text-cocoa">
          {nombre}
        </h1>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="aspect-[4/5] w-full overflow-hidden bg-butter-deep sm:aspect-[16/9]">
        <img
          src={foto.fullUrl}
          alt={foto.alt}
          width={1600}
          height={900}
          className="h-full w-full object-cover"
        />
      </div>

      {/*
        Una sombra muy suave al pie de la foto: no es decoración, es lo único
        que garantiza que el logotipo se lea sobre cualquier fotografía, clara
        u oscura. Sin ella el nombre de la tienda desaparece según la foto.
      */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent"
      />

      <h1 className="pointer-events-none absolute bottom-0 left-0 px-5 pb-4 font-display text-[clamp(2.75rem,13vw,9rem)] font-extrabold leading-[0.78] tracking-[-0.055em] text-[color:var(--color-marca-sobre-foto,var(--color-butter))] sm:px-10 sm:pb-8">
        {nombre}
      </h1>
    </section>
  );
}

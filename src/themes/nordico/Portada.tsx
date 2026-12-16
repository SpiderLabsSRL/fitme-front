import type { PortadaProps } from '../contract.js';

/**
 * Debajo de qué proporción una foto deja de servir para una banda ancha.
 * Una campaña apaisada se recorta sin perder nada; una foto de estudio,
 * vertical, perdería la prenda entera.
 */
const APAISADA = 1.2;

/** El logotipo, con el tamaño que le toca según dónde esté apoyado. */
function Logotipo({ nombre, sobreFoto }: { nombre: string; sobreFoto: boolean }) {
  const color = sobreFoto
    ? 'text-[color:var(--color-marca-sobre-foto,var(--color-butter))]'
    : 'text-cocoa';
  return (
    <h1
      className={`font-display text-[clamp(2.75rem,13vw,9rem)] font-extrabold leading-[0.8] tracking-[-0.055em] ${color}`}
    >
      {nombre}
    </h1>
  );
}

/**
 * La fotografía y el logotipo, en el único momento fuerte de la página: todo
 * lo que sigue es papel y aire, así que es acá donde va el color de la marca.
 *
 * El maquetado lo decide la foto, no el tema. Una foto apaisada aguanta la
 * banda a sangre con el logotipo encima, y ahí la sombra al pie es lo único
 * que garantiza que se lea sobre cualquier fotografía, clara u oscura. Una
 * foto vertical —la de estudio, la que de verdad sube una tienda de ropa— en
 * esa banda se recortaría a una franja del medio, así que va entera al lado
 * del logotipo. Sin foto, el logotipo solo sobre papel, en tinta: un color de
 * marca claro no tendría contraste.
 */
export function Portada({ nombre, destacada }: PortadaProps) {
  const foto = destacada?.images[0];

  if (!foto) {
    return (
      <section className="px-5 pb-12 pt-20 sm:px-10 sm:pb-20 sm:pt-32">
        <Logotipo nombre={nombre} sobreFoto={false} />
      </section>
    );
  }

  const proporcion = foto.height > 0 ? foto.width / foto.height : 1;

  if (proporcion < APAISADA) {
    return (
      <section className="grid items-end gap-6 px-5 pb-10 pt-8 sm:grid-cols-[1fr_1fr] sm:gap-10 sm:px-10 sm:pb-16 sm:pt-14">
        {/*
          La foto va entera, salvo que sea tan larga que la portada ocupe dos
          pantallas: pasado ese alto se recorta por abajo, porque en una foto
          de ropa lo que importa está arriba.
        */}
        <div className="overflow-hidden bg-butter-deep">
          <img
            src={foto.fullUrl}
            alt={foto.alt}
            width={foto.width}
            height={foto.height}
            className="h-auto max-h-[80vh] w-full object-cover object-top"
          />
        </div>
        <div className="sm:pb-6">
          <Logotipo nombre={nombre} sobreFoto={false} />
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="aspect-[16/9] w-full overflow-hidden bg-butter-deep">
        <img
          src={foto.fullUrl}
          alt={foto.alt}
          width={foto.width}
          height={foto.height}
          className="h-full w-full object-cover"
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent"
      />

      <div className="pointer-events-none absolute bottom-0 left-0 px-5 pb-4 sm:px-10 sm:pb-8">
        <Logotipo nombre={nombre} sobreFoto />
      </div>
    </section>
  );
}

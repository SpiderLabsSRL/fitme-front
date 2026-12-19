import { Link, NavLink } from 'react-router-dom';
import type { LayoutProps } from '../contract.js';

/**
 * Cabecera de tienda grande: el logotipo al centro, en mayúsculas anchas, y
 * los accesos en los extremos. Debajo, una tira de categorías que en el
 * celular se arrastra con el dedo.
 *
 * Todo pegado al borde de la pantalla y sin esquinas redondeadas: acá el
 * aire no es el gesto, la foto lo es.
 */
export function Layout({ nombre, tienda, nav, prendasEnCarrito, children }: LayoutProps) {
  const redes = [
    { href: tienda?.instagram, label: 'Instagram' },
    { href: tienda?.tiktok, label: 'TikTok' },
    { href: tienda?.facebook, label: 'Facebook' },
    {
      href: tienda?.whatsapp ? `https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}` : '',
      label: 'WhatsApp',
    },
  ].filter((red) => Boolean(red.href));

  return (
    <div className="flex min-h-dvh flex-col bg-butter">
      <header className="sticky top-0 z-30 bg-butter">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-3.5 sm:px-6">
          <span />

          <Link
            to="/"
            className="font-display text-center text-lg font-bold uppercase leading-none tracking-[0.22em] text-cocoa sm:text-2xl"
            style={{ fontStretch: '115%' }}
          >
            {nombre}
          </Link>

          <Link
            to="/carrito"
            className="justify-self-end text-xs font-medium uppercase tracking-[0.16em] text-cocoa"
            aria-label={
              prendasEnCarrito > 0 ? `Carrito, ${prendasEnCarrito} prendas` : 'Carrito vacío'
            }
          >
            Carrito
            <span className="ml-2 inline-flex h-4.5 min-w-4.5 items-center justify-center bg-cocoa px-1 text-[0.65rem] font-semibold text-butter">
              {prendasEnCarrito}
            </span>
          </Link>
        </div>

        <nav className="flex gap-6 overflow-x-auto border-y border-cocoa/15 px-4 py-2.5 text-[0.7rem] font-medium uppercase tracking-[0.16em] sm:justify-center sm:px-6">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap ${isActive ? 'text-cocoa underline underline-offset-[6px]' : 'text-cocoa/60 hover:text-cocoa'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-24 border-t border-cocoa/15 bg-butter">
        {/*
          El manifiesto: una sola línea enorme y clarita, del ancho de la
          página. Es el único adorno del tema, y por eso es el único lugar
          donde la tipografía se estira hasta el borde.
        */}
        <p
          aria-hidden
          className="overflow-hidden whitespace-nowrap px-4 py-10 text-center font-display text-[clamp(1rem,3.4vw,2.6rem)] font-semibold uppercase leading-none tracking-[0.04em] text-cocoa/15 sm:px-6"
          style={{ fontStretch: '115%' }}
        >
          {nombre} · Cochabamba · Bolivia
        </p>

        <div className="grid gap-8 border-t border-cocoa/15 px-4 py-12 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cocoa">
              Dónde estamos
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cocoa/70">
              {tienda?.addressText || 'Cochabamba, Bolivia'}
            </p>
          </div>

          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cocoa">
              Cómo recibís tu pedido
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cocoa/70">
              {tienda?.shippingNote ||
                'Envíos a todo el país. Entregas en Cochabamba coordinadas por WhatsApp.'}
            </p>
          </div>

          {redes.length > 0 ? (
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cocoa">
                Seguinos
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {redes.map((red) => (
                  <li key={red.label}>
                    <a
                      className="text-cocoa/70 underline underline-offset-4 hover:text-cocoa"
                      href={red.href}
                    >
                      {red.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </footer>
    </div>
  );
}

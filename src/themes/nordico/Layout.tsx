import { Link, NavLink } from 'react-router-dom';
import type { LayoutProps } from '../contract.js';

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
      <header className="sticky top-0 z-30 border-b border-cocoa/12 bg-butter/95 backdrop-blur">
        <div className="flex items-center justify-between gap-6 px-5 py-4 sm:px-10">
          <Link
            to="/"
            className="font-display text-lg font-extrabold tracking-[-0.04em] text-cocoa"
          >
            {nombre}
          </Link>

          <nav className="hidden items-center gap-7 text-sm sm:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive
                    ? 'border-b border-cocoa pb-0.5 text-cocoa'
                    : 'border-b border-transparent pb-0.5 text-cocoa/65 hover:text-cocoa'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/carrito"
            className="flex items-center gap-2 text-sm text-cocoa"
            aria-label={
              prendasEnCarrito > 0 ? `Carrito, ${prendasEnCarrito} prendas` : 'Carrito vacío'
            }
          >
            Carrito
            <span className="inline-flex h-5 min-w-5 items-center justify-center bg-pink px-1.5 text-xs font-semibold text-cocoa">
              {prendasEnCarrito}
            </span>
          </Link>
        </div>

        <nav className="flex gap-5 overflow-x-auto border-t border-cocoa/12 px-5 py-2.5 text-sm sm:hidden">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'text-cocoa' : 'text-cocoa/65')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-cocoa/12 px-5 pt-14 sm:px-10">
        <div className="grid gap-10 pb-14 sm:grid-cols-3">
          <div>
            <p className="text-sm text-cocoa">Dónde estamos</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cocoa/70">
              {tienda?.addressText || 'Cochabamba, Bolivia'}
            </p>
          </div>

          <div>
            <p className="text-sm text-cocoa">Cómo recibís tu pedido</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cocoa/70">
              {tienda?.shippingNote ||
                'Envíos a todo el país. Entregas en Cochabamba coordinadas por WhatsApp.'}
            </p>
          </div>

          {redes.length > 0 ? (
            <div>
              <p className="text-sm text-cocoa">Seguinos</p>
              <ul className="mt-3 space-y-2 text-sm">
                {redes.map((red) => (
                  <li key={red.label}>
                    <a className="text-cocoa/70 underline underline-offset-4 hover:text-cocoa" href={red.href}>
                      {red.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/*
          El logotipo cierra la página como una marca de agua. Va en el color
          de la marca: es decorativo, así que puede ser suave, y es lo último
          que queda en la retina.
        */}
        <p
          aria-hidden
          className="font-display text-[clamp(3rem,16vw,12rem)] font-extrabold leading-[0.78] tracking-[-0.055em] text-pink/50"
        >
          {nombre}
        </p>
      </footer>
    </div>
  );
}

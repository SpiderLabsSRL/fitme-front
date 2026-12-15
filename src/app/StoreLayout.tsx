import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { countItems, useCart } from '@/features/cart/cart.store.js';
import { useStoreInfo } from '@/features/catalog/catalog.api.js';
import { applyBrand } from '@/features/catalog/brand.js';

const NAV = [
  { to: '/', label: 'Catálogo', end: true },
  { to: '/conjuntos', label: 'Conjuntos', end: false },
  { to: '/nosotros', label: 'Nosotros', end: false },
];

export function StoreLayout() {
  const lines = useCart((state) => state.lines);
  const count = countItems(lines);
  const { data: store } = useStoreInfo();
  const name = store?.name ?? 'FITMÉ';

  // La tienda se pinta con sus propios colores; el mismo front sirve a todas.
  useEffect(() => {
    applyBrand(store?.brand);
    if (store?.name) document.title = `${store.name} — Ropa deportiva`;
  }, [store?.brand, store?.name]);

  return (
    <div className="min-h-dvh bg-butter">
      {/* El filo de leopardo: el print entra cortado por el borde, como en el catálogo. */}
      <div aria-hidden className="leopard-edge fixed inset-y-0 left-0 z-40 w-6 sm:w-10" />

      <header className="sticky top-0 z-30 bg-butter/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 py-5 pl-8 pr-5 sm:pl-12">
          <Link to="/" className="text-2xl font-extrabold tracking-tighter text-pink-deep">
            {name}
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium sm:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? 'text-cocoa underline underline-offset-8' : 'text-cocoa/60 hover:text-cocoa'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/carrito"
            className="flex items-center gap-2 text-sm font-semibold text-cocoa"
            aria-label={count > 0 ? `Carrito, ${count} prendas` : 'Carrito vacío'}
          >
            Carrito
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-pink px-2 text-xs font-bold text-cocoa">
              {count}
            </span>
          </Link>
        </div>

        <nav className="flex gap-5 overflow-x-auto px-8 pb-3 text-sm font-medium sm:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'text-cocoa' : 'text-cocoa/60')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="pl-6 sm:pl-10">
        <Outlet />
      </main>

      <footer className="mt-20 bg-cocoa pb-14 pl-8 pr-5 pt-14 text-milk sm:pl-12">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">
          <div>
            <p className="text-3xl font-extrabold tracking-tighter text-pink">{name}</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-milk/70">
              {store?.addressText || 'Cochabamba, Bolivia'}
            </p>
          </div>

          <div className="text-sm leading-relaxed text-milk/70">
            <p className="font-semibold text-milk">Cómo recibís tu pedido</p>
            <p className="mt-3 max-w-xs">
              {store?.shippingNote ||
                'Envíos a todo el país. Entregas en Cochabamba coordinadas por WhatsApp.'}
            </p>
          </div>

          <div className="text-sm">
            <p className="font-semibold text-milk">Seguinos</p>
            <ul className="mt-3 space-y-2">
              {store?.instagram ? (
                <li>
                  <a className="text-milk/70 hover:text-pink" href={store.instagram}>
                    Instagram
                  </a>
                </li>
              ) : null}
              {store?.tiktok ? (
                <li>
                  <a className="text-milk/70 hover:text-pink" href={store.tiktok}>
                    TikTok
                  </a>
                </li>
              ) : null}
              {store?.facebook ? (
                <li>
                  <a className="text-milk/70 hover:text-pink" href={store.facebook}>
                    Facebook
                  </a>
                </li>
              ) : null}
              {store?.whatsapp ? (
                <li>
                  <a
                    className="text-milk/70 hover:text-pink"
                    href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`}
                  >
                    WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <p className="mx-auto mt-12 max-w-6xl text-xs text-milk/40">
          {[name, store?.addressText].filter(Boolean).join(' · ')}
        </p>
      </footer>
    </div>
  );
}

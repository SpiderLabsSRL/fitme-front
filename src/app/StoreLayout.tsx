import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { countItems, useCart } from '@/features/cart/cart.store.js';
import { useStoreInfo } from '@/features/catalog/catalog.api.js';
import { TemaProvider, useTema } from '@/themes/context.js';
import type { NavItem } from '@/themes/contract.js';
import type { StoreInfo } from '@/shared/api/types.js';

const NAV: NavItem[] = [
  { to: '/', label: 'Catálogo', end: true },
  { to: '/conjuntos', label: 'Conjuntos', end: false },
  { to: '/nosotros', label: 'Nosotros', end: false },
];

/**
 * El marco de la tienda. No dibuja nada: trae los datos de la tienda, carga
 * su tema y le pasa el contenido.
 */
export function StoreLayout() {
  const { data: tienda } = useStoreInfo();

  useEffect(() => {
    if (tienda?.name) document.title = `${tienda.name} — Ropa deportiva`;
  }, [tienda?.name]);

  return (
    <TemaProvider tienda={tienda}>
      <Marco tienda={tienda} />
    </TemaProvider>
  );
}

function Marco({ tienda }: { tienda: StoreInfo | undefined }) {
  const { Layout } = useTema();
  const lineas = useCart((estado) => estado.lines);

  return (
    <Layout
      nombre={tienda?.name ?? 'FITMÉ'}
      tienda={tienda}
      nav={NAV}
      prendasEnCarrito={countItems(lineas)}
    >
      <Outlet />
    </Layout>
  );
}

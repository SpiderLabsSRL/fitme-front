import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { countItems, useCart } from '@/features/cart/cart.store.js';
import { useStoreInfo } from '@/features/catalog/catalog.api.js';
import { TemaProvider, useTema } from '@/themes/context.js';
import type { NavItem } from '@/themes/contract.js';
import type { StoreInfo } from '@/shared/api/types.js';

/**
 * El menú de la tienda.
 *
 * Los conjuntos aparecen sólo si la tienda tiene alguno: una zapatería no
 * los arma, y un menú que lleva a una página vacía se lee como una tienda
 * rota. En el panel la sección está siempre, porque si no, no habría por
 * dónde crear el primero.
 */
function navDe(tienda: StoreInfo | undefined): NavItem[] {
  return [
    { to: '/', label: 'Catálogo', end: true },
    ...(tienda?.hasBundles ? [{ to: '/conjuntos', label: 'Conjuntos', end: false }] : []),
    { to: '/nosotros', label: 'Nosotros', end: false },
  ];
}

/**
 * El marco de la tienda. No dibuja nada: trae los datos de la tienda, carga
 * su tema y le pasa el contenido.
 */
export function StoreLayout() {
  const { data: tienda } = useStoreInfo();

  // El título lleva el nombre de la tienda y nada más: cualquier bajada que
  // escribamos acá sería de una sola tienda, y las otras la heredarían.
  useEffect(() => {
    if (tienda?.name) document.title = tienda.name;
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
      nombre={tienda?.name?.trim() || 'Tienda'}
      tienda={tienda}
      nav={navDe(tienda)}
      prendasEnCarrito={countItems(lineas)}
    >
      <Outlet />
    </Layout>
  );
}

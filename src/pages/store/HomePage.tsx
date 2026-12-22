import { useSearchParams } from 'react-router-dom';
import { useCategories, useProducts, useStoreInfo } from '@/features/catalog/catalog.api.js';
import { useNombreDeTienda } from '@/features/catalog/store-name.js';
import { useTema } from '@/themes/context.js';

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const { data: tienda } = useStoreInfo();
  const nombre = useNombreDeTienda();
  const { Portada, Filtros, Grilla } = useTema();

  const categoria = params.get('categoria') ?? undefined;
  const busqueda = params.get('q') ?? undefined;
  const soloDescuento = params.get('promo') === '1';
  const filtrando = Boolean(categoria || busqueda || soloDescuento);

  const categorias = useCategories();
  const prendas = useProducts({ category: categoria, search: busqueda, onlyDiscounted: soloDescuento });

  const setParam = (clave: string, valor: string | null) => {
    const siguiente = new URLSearchParams(params);
    if (valor === null) siguiente.delete(clave);
    else siguiente.set(clave, valor);
    setParams(siguiente, { replace: true });
  };

  const items = prendas.data?.items ?? [];

  return (
    <>
      {/*
        La prenda de portada es la primera del catálogo entero. Con un filtro
        puesto no mandamos ninguna: quien está buscando algo concreto quiere
        ver resultados, no una campaña.
      */}
      <Portada nombre={nombre} tienda={tienda} destacada={filtrando ? undefined : items[0]} />

      <Filtros
        categorias={categorias.data?.items ?? []}
        categoria={categoria}
        busqueda={busqueda}
        soloDescuento={soloDescuento}
        onCategoria={(slug) => setParam('categoria', slug)}
        onBusqueda={(texto) => setParam('q', texto)}
        onSoloDescuento={(valor) => setParam('promo', valor ? '1' : null)}
      />

      <Grilla
        prendas={items}
        cargando={prendas.isPending}
        error={prendas.isError}
        vacio={
          prendas.isPending || prendas.isError || items.length > 0
            ? null
            : filtrando
              ? 'sin-resultados'
              : 'sin-prendas'
        }
      />
    </>
  );
}

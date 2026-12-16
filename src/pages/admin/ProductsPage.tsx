import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useAdminProducts,
  useArchiveProduct,
  useSetProductVisibility,
  useUnarchiveProduct,
} from '@/features/admin/admin.api.js';
import { ButtonLink } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { formatBs } from '@/shared/ui/money.js';
import { ApiError } from '@/shared/api/client.js';
import { Cell, inputClass, PageHeader, Row, Table, Tag } from './ui.js';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const products = useAdminProducts(search, includeArchived);
  const setVisibility = useSetProductVisibility();
  const archive = useArchiveProduct();
  const unarchive = useUnarchiveProduct();

  return (
    <>
      <PageHeader
        title="Prendas"
        description="Lo que está oculto no aparece en la tienda, pero sigue en los pedidos viejos."
        action={<ButtonLink to="/admin/prendas/nueva" size="sm">Nueva prenda</ButtonLink>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <input
          className={`${inputClass} max-w-xs`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre"
        />
        <label className="flex items-center gap-2 text-sm text-panel-muted">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) => setIncludeArchived(event.target.checked)}
          />
          Ver archivadas
        </label>
      </div>

      {archive.isError || unarchive.isError ? (
        <div className="mb-4">
          <ErrorNote
            message={
              (archive.error ?? unarchive.error) instanceof ApiError
                ? (archive.error ?? unarchive.error)!.message
                : 'No pudimos cambiar el archivo de la prenda.'
            }
          />
        </div>
      ) : null}

      {products.isPending ? (
        <Spinner label="Cargando prendas" />
      ) : (
        <Table head={['Prenda', 'Categoría', 'Precio', 'Variantes', 'Stock', 'Estado', '']}>
          {products.data?.items.map((product) => {
            const available = product.variants.reduce(
              (total, variant) => total + variant.stock.available,
              0,
            );
            const reserved = product.variants.reduce(
              (total, variant) => total + variant.stock.reserved,
              0,
            );
            return (
              <Row key={product.id}>
                <Cell>
                  <Link
                    to={`/admin/prendas/${product.id}`}
                    className="font-semibold underline underline-offset-4"
                  >
                    {product.name}
                  </Link>
                  <span className="block text-xs text-panel-muted">{product.slug}</span>
                </Cell>
                <Cell>{product.category?.name ?? '—'}</Cell>
                <Cell align="right">{formatBs(product.priceCents)}</Cell>
                <Cell align="right">{product.variants.length}</Cell>
                <Cell align="right">
                  {available}
                  {reserved > 0 ? (
                    <span className="block text-xs text-panel-muted">{reserved} reservadas</span>
                  ) : null}
                </Cell>
                <Cell>
                  {product.isArchived ? (
                    <Tag tone="off">Archivada</Tag>
                  ) : product.isVisible ? (
                    <Tag tone="done">En la tienda</Tag>
                  ) : (
                    <Tag tone="off">Oculta</Tag>
                  )}
                </Cell>
                <Cell align="right">
                  <div className="flex justify-end gap-3 text-xs font-semibold">
                    {product.isArchived ? (
                      <button
                        type="button"
                        className="underline underline-offset-4"
                        onClick={() => unarchive.mutate(product.id)}
                      >
                        Sacar del archivo
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="underline underline-offset-4"
                          onClick={() =>
                            setVisibility.mutate({ id: product.id, isVisible: !product.isVisible })
                          }
                        >
                          {product.isVisible ? 'Ocultar' : 'Mostrar'}
                        </button>
                        <button
                          type="button"
                          className="text-berry underline underline-offset-4"
                          onClick={() => archive.mutate(product.id)}
                        >
                          Archivar
                        </button>
                      </>
                    )}
                  </div>
                </Cell>
              </Row>
            );
          })}
        </Table>
      )}
    </>
  );
}

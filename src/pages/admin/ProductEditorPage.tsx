import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useAdminCategories,
  useAdminProduct,
  useColors,
  useDeleteImage,
  useSaveProduct,
  useSetVariantVisibility,
  useSizes,
  useUploadImage,
} from '@/features/admin/admin.api.js';
import { ApiError } from '@/shared/api/client.js';
import { Button } from '@/shared/ui/Button.js';
import { ErrorNote, Spinner } from '@/shared/ui/Feedback.js';
import { bsToCents, Card, centsToBs, inputClass, Labeled, PageHeader } from './ui.js';

interface DraftVariant {
  colorId: string;
  sizeId: string;
  priceOverride: string;
  isVisible: boolean;
  existingId?: string;
}

export function ProductEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = useAdminProduct(id);
  const colors = useColors();
  const sizes = useSizes();
  const categories = useAdminCategories();
  const save = useSaveProduct(id);
  const uploadImage = useUploadImage();
  const deleteImage = useDeleteImage();
  const setVariantVisibility = useSetVariantVisibility();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [variants, setVariants] = useState<DraftVariant[]>([]);
  const [uploadColorId, setUploadColorId] = useState('');

  /**
   * Las fotos, separadas por color, porque en una sola fila revuelta no hay
   * forma de saber cuál es de cuál. Con un color elegido arriba se ve sólo
   * ese: así la pantalla muestra exactamente lo que se está por tocar.
   *
   * Un color puede tener varias fotos y así se ve acá, igual que en la
   * tienda, donde la ficha muestra todas las del color elegido.
   */
  const gruposDeFotos = useMemo(() => {
    const imagenes = existing.data?.images ?? [];
    const variantes = existing.data?.variants ?? [];
    const colores = [...new Map(variantes.map((v) => [v.colorId, v.colorName])).entries()];
    const todos = [
      { id: '', nombre: 'Para toda la prenda' },
      ...colores.map(([id, nombre]) => ({ id, nombre })),
    ];
    return todos
      .filter((grupo) => !uploadColorId || grupo.id === uploadColorId)
      .map((grupo) => ({
        ...grupo,
        fotos: imagenes.filter((imagen) => (imagen.colorId ?? '') === grupo.id),
      }))
      .filter((grupo) => grupo.fotos.length > 0);
  }, [existing.data, uploadColorId]);

  /**
   * Una categoría oculta no se muestra en la tienda, así que colgar una
   * prenda nueva de ahí es casi siempre un descuido. Se ofrecen sólo las que
   * están a la vista, salvo que la prenda ya esté en una oculta: en ese caso
   * aparece marcada, para no cambiársela por detrás al guardar.
   */
  const categoriasElegibles = useMemo(() => {
    const todas = categories.data?.items ?? [];
    return todas.filter((categoria) => categoria.isVisible !== false || categoria.id === categoryId);
  }, [categories.data, categoryId]);

  useEffect(() => {
    const product = existing.data;
    if (!product) return;
    setName(product.name);
    setDescription(product.description);
    setCategoryId(product.category?.id ?? '');
    setPrice(centsToBs(product.priceCents));
    setIsVisible(product.isVisible);
    setVariants(
      product.variants.map((variant) => ({
        colorId: variant.colorId,
        sizeId: variant.sizeId,
        priceOverride: centsToBs(variant.priceOverrideCents),
        isVisible: variant.isVisible,
        existingId: variant.id,
      })),
    );
  }, [existing.data]);

  if (id && existing.isPending) return <Spinner label="Cargando la prenda" />;

  const toggleCombination = (colorId: string, sizeId: string) => {
    setVariants((current) => {
      const match = current.find(
        (variant) => variant.colorId === colorId && variant.sizeId === sizeId,
      );
      if (match) {
        return current.filter(
          (variant) => !(variant.colorId === colorId && variant.sizeId === sizeId),
        );
      }
      return [...current, { colorId, sizeId, priceOverride: '', isVisible: true }];
    });
  };

  const submit = async () => {
    const saved = await save.mutateAsync({
      name,
      description,
      categoryId: categoryId || null,
      priceCents: bsToCents(price),
      isVisible,
      variants: variants.map((variant) => ({
        colorId: variant.colorId,
        sizeId: variant.sizeId,
        priceOverrideCents: variant.priceOverride ? bsToCents(variant.priceOverride) : null,
        isVisible: variant.isVisible,
      })),
    });
    navigate(`/admin/prendas/${saved.id}`, { replace: true });
  };

  return (
    <>
      <Link
        to="/admin/prendas"
        className="mb-3 inline-block text-sm text-panel-muted underline underline-offset-4 hover:text-panel-ink"
      >
        ← Todas las prendas
      </Link>

      <PageHeader
        title={id ? 'Editar prenda' : 'Nueva prenda'}
        description="El precio vive en la prenda. Una variante sólo lleva precio propio si hace falta."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Card className="space-y-4">
          <Labeled label="Nombre">
            <input
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enterizo manga cero"
            />
          </Labeled>

          <Labeled label="Descripción">
            <textarea
              className={inputClass}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Tela, calce, para qué sirve"
            />
          </Labeled>

          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Categoría">
              <select
                className={inputClass}
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Sin categoría</option>
                {categoriasElegibles.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                    {category.isVisible === false ? ' (oculta)' : ''}
                  </option>
                ))}
              </select>
            </Labeled>

            <Labeled label="Precio en Bs">
              <input
                className={inputClass}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                inputMode="decimal"
                placeholder="270"
              />
            </Labeled>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(event) => setIsVisible(event.target.checked)}
            />
            Mostrar en la tienda
          </label>

          {save.isError ? (
            <ErrorNote
              message={
                save.error instanceof ApiError ? save.error.message : 'No pudimos guardar la prenda.'
              }
            />
          ) : null}

          <Button onClick={submit} disabled={save.isPending || !name || variants.length === 0}>
            {save.isPending ? 'Guardando…' : 'Guardar prenda'}
          </Button>
        </Card>

        <Card>
          <h2 className="mb-1 text-sm font-semibold">Colores y tallas</h2>
          <p className="mb-4 text-xs text-panel-muted">
            Marcá cada combinación que existe. El stock se carga después, por lote.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="px-2 py-1 text-left text-panel-muted">Color</th>
                  {sizes.data?.items.map((size) => (
                    <th key={size.id} className="px-2 py-1 text-panel-muted">
                      {size.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {colors.data?.items.map((color) => (
                  <tr key={color.id} className="border-t border-panel-line">
                    <td className="px-2 py-1.5">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: color.hex }}
                        />
                        {color.name}
                      </span>
                    </td>
                    {sizes.data?.items.map((size) => {
                      const checked = variants.some(
                        (variant) => variant.colorId === color.id && variant.sizeId === size.id,
                      );
                      return (
                        <td key={size.id} className="px-2 py-1.5 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCombination(color.id, size.id)}
                            aria-label={`${color.name} talla ${size.name}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {existing.data ? (
        <Card className="mt-5">
          <h2 className="mb-1 text-sm font-semibold">Fotos</h2>
          <p className="mb-4 text-xs text-panel-muted">
            Subí la foto como viene: la optimizamos y generamos los tamaños para que la tienda
            cargue rápido.
          </p>

          <div className="mb-4 flex flex-wrap items-end gap-3">
            <Labeled
              label="Asociar a un color"
              hint="Abajo quedan a la vista sólo las fotos de ese color."
            >
              <select
                className={inputClass}
                value={uploadColorId}
                onChange={(event) => setUploadColorId(event.target.value)}
              >
                <option value="">Para toda la prenda</option>
                {[...new Map(existing.data.variants.map((v) => [v.colorId, v])).values()].map(
                  (variant) => (
                    <option key={variant.colorId} value={variant.colorId}>
                      {variant.colorName}
                    </option>
                  ),
                )}
              </select>
            </Labeled>

            <input
              type="file"
              accept="image/*"
              className="text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file || !existing.data) return;
                uploadImage.mutate({
                  productId: existing.data.id,
                  colorId: uploadColorId || null,
                  file,
                });
                event.target.value = '';
              }}
            />
            {uploadImage.isPending ? <Spinner label="Optimizando la foto" /> : null}
          </div>

          {uploadImage.isError ? (
            <ErrorNote
              message={
                uploadImage.error instanceof ApiError
                  ? uploadImage.error.message
                  : 'No pudimos subir la foto.'
              }
            />
          ) : null}

          {gruposDeFotos.length === 0 ? (
            <p className="text-sm text-panel-muted">
              {uploadColorId
                ? 'Todavía no hay fotos de este color.'
                : 'Todavía no hay fotos de esta prenda.'}
            </p>
          ) : (
            <div className="space-y-5">
              {gruposDeFotos.map((grupo) => (
                <div key={grupo.id || 'general'}>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-panel-muted">
                    {grupo.nombre} · {grupo.fotos.length}
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {grupo.fotos.map((image) => (
                      <figure key={image.id} className="w-28">
                        <img
                          src={image.thumbUrl}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          className="h-32 w-28 border border-panel-line bg-panel-sunk object-contain"
                        />
                        <button
                          type="button"
                          className="mt-1 text-xs text-berry underline underline-offset-4"
                          onClick={() => deleteImage.mutate(image.id)}
                        >
                          Quitar
                        </button>
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 className="mb-2 mt-6 text-sm font-semibold">Visibilidad por variante</h3>
          <div className="flex flex-wrap gap-2">
            {existing.data.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() =>
                  setVariantVisibility.mutate({ id: variant.id, isVisible: !variant.isVisible })
                }
                className={`px-3 py-1.5 text-xs ${
                  variant.isVisible
                    ? 'bg-panel-ink text-white'
                    : 'border border-panel-line text-panel-muted line-through'
                }`}
              >
                {variant.colorName} · {variant.sizeName}
              </button>
            ))}
          </div>
        </Card>
      ) : null}
    </>
  );
}

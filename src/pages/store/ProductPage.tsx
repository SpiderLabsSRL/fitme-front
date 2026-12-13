import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProduct } from '@/features/catalog/catalog.api.js';
import { useCart } from '@/features/cart/cart.store.js';
import { Button, ButtonLink } from '@/shared/ui/Button.js';
import { EmptyState, Spinner } from '@/shared/ui/Feedback.js';
import { Price } from '@/shared/ui/Price.js';

export function ProductPage() {
  const { slug = '' } = useParams();
  const { data: product, isPending, isError } = useProduct(slug);
  const addVariant = useCart((state) => state.addVariant);

  const [colorId, setColorId] = useState<string | null>(null);
  const [sizeId, setSizeId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const activeColor = colorId ?? product?.colors[0]?.id ?? null;

  const sizesForColor = useMemo(() => {
    if (!product || !activeColor) return [];
    return product.variants.filter((variant) => variant.colorId === activeColor);
  }, [product, activeColor]);

  const variant = sizesForColor.find((candidate) => candidate.sizeId === sizeId) ?? null;

  const gallery = useMemo(() => {
    if (!product) return [];
    const forColor = product.images.filter((image) => image.colorId === activeColor);
    return forColor.length > 0 ? forColor : product.images;
  }, [product, activeColor]);

  const [imageIndex, setImageIndex] = useState(0);
  const image = gallery[Math.min(imageIndex, gallery.length - 1)];

  if (isPending) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-12">
        <Spinner label="Cargando la prenda" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-12">
        <EmptyState
          title="No encontramos esa prenda"
          description="Puede que ya no esté en el catálogo."
          action={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
        />
      </div>
    );
  }

  const onAdd = () => {
    if (!variant) return;
    addVariant({
      variantId: variant.id,
      quantity: 1,
      productName: product.name,
      productSlug: product.slug,
      colorName: variant.colorName,
      sizeName: variant.sizeName,
      imageUrl: image?.thumbUrl ?? null,
      unitPriceCents: variant.finalPriceCents,
    });
    setAdded(true);
  };

  return (
    <article className="mx-auto max-w-6xl px-5 py-10 sm:px-12 sm:py-16">
      <Link to="/" className="text-sm text-cocoa/55 hover:text-cocoa">
        Volver al catálogo
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="aspect-[4/5] bg-cocoa">
            {image ? (
              <img
                src={image.fullUrl}
                alt={image.alt}
                width={1600}
                height={2000}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-milk/30">
                Sin foto todavía
              </div>
            )}
          </div>

          {gallery.length > 1 ? (
            <div className="mt-3 flex gap-3">
              {gallery.map((thumb, index) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setImageIndex(index)}
                  aria-label={`Ver foto ${index + 1}`}
                  className={`h-20 w-16 bg-cocoa ${
                    index === imageIndex ? 'ring-2 ring-berry' : 'opacity-70'
                  }`}
                >
                  <img src={thumb.thumbUrl} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h1 className="type-title">{product.name}</h1>
          {product.category ? (
            <p className="mt-2 text-sm text-cocoa/55">{product.category.name}</p>
          ) : null}

          <div className="mt-6">
            <Price
              baseCents={variant?.basePriceCents ?? product.fromBasePriceCents}
              finalCents={variant?.finalPriceCents ?? product.fromPriceCents}
              size="lg"
            />
            {variant?.discountLabel ? (
              <p className="mt-2 text-xs font-semibold tracking-wide text-berry">
                {variant.discountLabel}
              </p>
            ) : null}
          </div>

          {product.description ? (
            <p className="prose-fitme mt-6 text-sm leading-relaxed text-cocoa/75">
              {product.description}
            </p>
          ) : null}

          <fieldset className="mt-9">
            <legend className="text-xs font-semibold tracking-wide text-cocoa/70">Color</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => {
                    setColorId(color.id);
                    setSizeId(null);
                    setImageIndex(0);
                    setAdded(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 text-sm ${
                    activeColor === color.id
                      ? 'bg-cocoa text-milk'
                      : 'text-cocoa ring-1 ring-cocoa/20 hover:ring-cocoa/50'
                  } ${color.available === 0 ? 'opacity-45' : ''}`}
                >
                  <span
                    aria-hidden
                    className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="text-xs font-semibold tracking-wide text-cocoa/70">Talla</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {sizesForColor.map((candidate) => {
                const soldOut = candidate.available <= 0;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSizeId(candidate.sizeId);
                      setAdded(false);
                    }}
                    className={`min-w-14 px-4 py-2 text-sm font-semibold ${
                      sizeId === candidate.sizeId
                        ? 'bg-cocoa text-milk'
                        : 'text-cocoa ring-1 ring-cocoa/20 hover:ring-cocoa/50'
                    } ${soldOut ? 'cursor-not-allowed text-cocoa/35 line-through ring-cocoa/10' : ''}`}
                  >
                    {candidate.sizeName}
                  </button>
                );
              })}
            </div>
            {variant?.availability === 'ULTIMAS' ? (
              <p className="mt-3 text-xs font-semibold text-berry">
                Quedan {variant.available} en esta talla
              </p>
            ) : null}
          </fieldset>

          <div className="mt-9 space-y-3">
            <Button
              onClick={onAdd}
              disabled={!variant || variant.available <= 0}
              full
              tone="pink"
            >
              {!variant
                ? 'Elegí color y talla'
                : variant.available <= 0
                  ? 'Agotado en esta talla'
                  : 'Agregar al carrito'}
            </Button>

            {added ? (
              <div className="flex items-center justify-between bg-pink/35 px-4 py-3 text-sm text-cocoa">
                <span>Lo agregamos a tu carrito.</span>
                <Link to="/carrito" className="font-semibold underline underline-offset-4">
                  Ver carrito
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

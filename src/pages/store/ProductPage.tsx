import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProduct } from '@/features/catalog/catalog.api.js';
import { useCart } from '@/features/cart/cart.store.js';
import { useTema } from '@/themes/context.js';
import { ButtonLink } from '@/shared/ui/Button.js';

export function ProductPage() {
  const { slug = '' } = useParams();
  const { data: prenda, isPending, isError } = useProduct(slug);
  const agregarVariante = useCart((estado) => estado.addVariant);
  const { Ficha, Estado } = useTema();

  const [colorId, setColorId] = useState<string | null>(null);
  const [tallaId, setTallaId] = useState<string | null>(null);
  const [fotoActiva, setFotoActiva] = useState(0);
  const [agregada, setAgregada] = useState(false);

  const colorActivo = colorId ?? prenda?.colors[0]?.id ?? null;

  const tallas = useMemo(() => {
    if (!prenda || !colorActivo) return [];
    return prenda.variants.filter((variante) => variante.colorId === colorActivo);
  }, [prenda, colorActivo]);

  const variante = tallas.find((candidata) => candidata.sizeId === tallaId) ?? null;

  const galeria = useMemo(() => {
    if (!prenda) return [];
    const delColor = prenda.images.filter((imagen) => imagen.colorId === colorActivo);
    return delColor.length > 0 ? delColor : prenda.images;
  }, [prenda, colorActivo]);

  if (isPending) {
    return (
      <div className="px-5 py-20 sm:px-10">
        <Estado tono="cargando" titulo="Cargando la prenda" />
      </div>
    );
  }

  if (isError || !prenda) {
    return (
      <div className="px-5 py-20 sm:px-10">
        <Estado
          tono="vacio"
          titulo="No encontramos esa prenda"
          detalle="Puede que ya no esté en el catálogo."
          accion={<ButtonLink to="/">Ver el catálogo</ButtonLink>}
        />
      </div>
    );
  }

  const onAgregar = () => {
    if (!variante) return;
    const foto = galeria[Math.min(fotoActiva, galeria.length - 1)];
    agregarVariante({
      variantId: variante.id,
      quantity: 1,
      productName: prenda.name,
      productSlug: prenda.slug,
      colorName: variante.colorName,
      sizeName: variante.sizeName,
      imageUrl: foto?.thumbUrl ?? null,
      unitPriceCents: variante.finalPriceCents,
    });
    setAgregada(true);
  };

  return (
    <Ficha
      prenda={prenda}
      galeria={galeria}
      fotoActiva={fotoActiva}
      onFoto={setFotoActiva}
      colorId={colorActivo}
      onColor={(id) => {
        setColorId(id);
        setTallaId(null);
        setFotoActiva(0);
        setAgregada(false);
      }}
      tallaId={tallaId}
      onTalla={(id) => {
        setTallaId(id);
        setAgregada(false);
      }}
      tallas={tallas}
      variante={variante}
      agregada={agregada}
      onAgregar={onAgregar}
    />
  );
}

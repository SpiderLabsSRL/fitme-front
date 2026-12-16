import type { ProductImage, PublicProduct, PublicVariant } from '@/shared/api/types.js';

/** Por defecto, una foto de estudio: vertical, que es lo que sube una tienda de ropa. */
export function anImage(overrides: Partial<ProductImage> = {}): ProductImage {
  return {
    id: 'img-1',
    colorId: null,
    thumbUrl: 'https://cdn.example/thumb.webp',
    cardUrl: 'https://cdn.example/card.webp',
    fullUrl: 'https://cdn.example/full.webp',
    placeholder: '',
    width: 800,
    height: 1000,
    alt: 'Enterizo manga cero de frente',
    ...overrides,
  };
}

export function aVariant(overrides: Partial<PublicVariant> = {}): PublicVariant {
  return {
    id: 'v-rojo-s',
    colorId: 'col-rojo',
    colorName: 'Rojo',
    colorHex: '#C62828',
    sizeId: 'siz-s',
    sizeName: 'S',
    sku: 'ENT-ROJ-S',
    basePriceCents: 27000,
    finalPriceCents: 27000,
    discountCents: 0,
    discountLabel: '',
    available: 5,
    availability: 'DISPONIBLE',
    ...overrides,
  };
}

export function aProduct(overrides: Partial<PublicProduct> = {}): PublicProduct {
  const variants = overrides.variants ?? [aVariant()];
  return {
    id: 'p-enterizo',
    slug: 'enterizo-manga-cero',
    name: 'Enterizo manga cero',
    description: 'Compresión media',
    category: { id: 'c-1', name: 'Enterizos', slug: 'enterizos' },
    images: [],
    colors: [{ id: 'col-rojo', name: 'Rojo', hex: '#C62828', available: 5 }],
    sizes: [{ id: 'siz-s', name: 'S', available: 5 }],
    fromPriceCents: 27000,
    fromBasePriceCents: 27000,
    maxSavingsCents: 0,
    isSoldOut: false,
    ...overrides,
    variants,
  };
}

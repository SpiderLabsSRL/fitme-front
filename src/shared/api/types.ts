export type Availability = 'DISPONIBLE' | 'ULTIMAS' | 'AGOTADO';
export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
export type OrderChannel = 'WEB' | 'MANUAL';
export type Fulfillment = 'PICKUP' | 'TRY_ON' | 'CITY_DELIVERY' | 'NATIONAL_SHIPPING';
/** Una venta registrada a mano ya está cerrada: se entregó, no se probó. */
export type ManualFulfillment = Exclude<Fulfillment, 'TRY_ON'>;
export type DiscountType = 'PERCENT' | 'FIXED_AMOUNT' | 'FIXED_PRICE';
export type DiscountScope = 'VARIANT' | 'PRODUCT' | 'CATEGORY';
export type DiscountEndMode = 'NONE' | 'DATE' | 'STOCK_OUT';

export interface ProductImage {
  id: string;
  colorId: string | null;
  thumbUrl: string;
  cardUrl: string;
  fullUrl: string;
  placeholder: string;
  width: number;
  height: number;
  alt: string;
}

export interface PublicVariant {
  id: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeName: string;
  sku: string;
  basePriceCents: number;
  finalPriceCents: number;
  discountCents: number;
  discountLabel: string;
  available: number;
  availability: Availability;
}

export interface PublicProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: { id: string; name: string; slug: string } | null;
  images: ProductImage[];
  colors: { id: string; name: string; hex: string; available: number }[];
  sizes: { id: string; name: string; available: number }[];
  variants: PublicVariant[];
  fromPriceCents: number;
  fromBasePriceCents: number;
  maxSavingsCents: number;
  isSoldOut: boolean;
}

export interface PublicBundle {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  baseTotalCents: number;
  savingsCents: number;
  isAvailable: boolean;
  coverUrl: string | null;
  items: {
    variantId: string;
    quantity: number;
    productName: string;
    productSlug: string;
    colorName: string;
    colorHex: string;
    sizeName: string;
  }[];
}

export interface QuoteLine {
  variantId: string;
  quantity: number;
  productName: string;
  colorName: string;
  sizeName: string;
  sku: string;
  unitBasePriceCents: number;
  unitPriceCents: number;
  discountCents: number;
  lineTotalCents: number;
  discountLabel: string;
  bundleId: string | null;
  bundleInstance: number | null;
}

export interface Quote {
  lines: QuoteLine[];
  subtotalCents: number;
  catalogDiscountCents: number;
  couponDiscountCents: number;
  manualDiscountCents: number;
  totalCents: number;
  savingsCents: number;
  couponRejection: string | null;
  couponMessage: string | null;
}

export interface PlacedOrder {
  id: string;
  code: string;
  status: OrderStatus;
  totalCents: number;
  savingsCents: number;
  whatsappUrl: string | null;
  whatsappMessage: string;
}

export interface TrackedOrder {
  code: string;
  status: OrderStatus;
  fulfillment: Fulfillment;
  createdAt: string;
  reservedUntil: string | null;
  contactName: string;
  subtotalCents: number;
  savingsCents: number;
  totalCents: number;
  whatsappUrl: string | null;
  items: {
    quantity: number;
    productName: string;
    colorName: string;
    sizeName: string;
    lineTotalCents: number;
  }[];
}

export interface StoreBrand {
  logoUrl: string;
  /** La voz de la marca: el acento fuerte. */
  primaryColor: string;
  /** El papel sobre el que se apoya todo. */
  surfaceColor: string;
  /** La tinta, y el lienzo de la grilla de prendas. */
  inkColor: string;
  /** Texto chico de énfasis: ahorros, avisos. */
  accentColor: string;
}

export interface StoreInfo {
  name: string;
  slug: string;
  /** El tema con el que la tienda se dibuja. */
  theme: string;
  /** Si tiene conjuntos vigentes: la que no los usa no muestra la sección. */
  hasBundles: boolean;
  whatsapp: string;
  aboutText: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  addressText: string;
  shippingNote: string;
  brand: StoreBrand;
}

export interface Principal {
  userId: string;
  email: string;
  name: string;
  roleId: string;
  roleName: string;
  grantsAll: boolean;
  permissions: string[];
}

export interface StockLevel {
  onHand: number;
  reserved: number;
  available: number;
}

export interface AdminVariant {
  id: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeName: string;
  sku: string;
  priceOverrideCents: number | null;
  effectivePriceCents: number;
  isVisible: boolean;
  stock: StockLevel;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  isVisible: boolean;
  isArchived: boolean;
  createdAt: string;
  category: { id: string; name: string; slug: string } | null;
  images: (ProductImage & { position: number })[];
  variants: AdminVariant[];
}

export interface AdminOrderItem {
  id: string;
  variantId: string;
  quantity: number;
  productName: string;
  colorName: string;
  sizeName: string;
  sku: string;
  unitPriceCents: number;
  discountCents: number;
  lineTotalCents: number;
  discountLabel: string;
  bundleId: string | null;
}

export interface AdminOrder {
  id: string;
  code: string;
  status: OrderStatus;
  channel: OrderChannel;
  fulfillment: Fulfillment;
  contactName: string;
  contactPhone: string;
  city: string;
  address: string;
  note: string;
  subtotalCents: number;
  catalogDiscountCents: number;
  couponDiscountCents: number;
  manualDiscountCents: number;
  totalCents: number;
  reservedUntil: string | null;
  cancelReason: string | null;
  createdAt: string;
  completedAt: string | null;
  items: AdminOrderItem[];
}

export interface CustomerSummary {
  id: string;
  phone: string;
  name: string;
  note: string;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  totalSpentCents: number;
  averageTicketCents: number;
  firstSeenAt: string;
  lastPurchaseAt: string | null;
}

export interface AgingBatch {
  batchId: string;
  variantId: string;
  receivedAt: string;
  daysInStock: number;
  availableFromBatch: number;
  productId: string;
  productName: string;
  colorName: string;
  sizeName: string;
  sku: string;
}

export interface Discount {
  id: string;
  name: string;
  type: DiscountType;
  value: number;
  endMode: DiscountEndMode;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  priority: number;
  targets: {
    id: string;
    scope: DiscountScope;
    variantId: string | null;
    productId: string | null;
    categoryId: string | null;
    product?: { name: string } | null;
    category?: { name: string } | null;
    variant?: { sku: string; product: { name: string }; color: { name: string }; size: { name: string } } | null;
  }[];
}

export interface Coupon {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  minTotalCents: number | null;
  maxUses: number | null;
  usedCount: number;
  perPhoneLimit: number | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
}

export interface AdminBundle {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  items: {
    id: string;
    variantId: string;
    quantity: number;
    variant: {
      sku: string;
      product: { name: string };
      color: { name: string; hex: string };
      size: { name: string };
    };
  }[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

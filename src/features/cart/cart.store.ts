import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartVariantLine {
  kind: 'variant';
  variantId: string;
  quantity: number;
  /** Copia para poder dibujar el carrito sin volver a pedir el catálogo. */
  productName: string;
  productSlug: string;
  colorName: string;
  sizeName: string;
  imageUrl: string | null;
  unitPriceCents: number;
}

export interface CartBundleLine {
  kind: 'bundle';
  bundleId: string;
  quantity: number;
  name: string;
  imageUrl: string | null;
  priceCents: number;
}

export type CartLine = CartVariantLine | CartBundleLine;

export interface CartState {
  lines: CartLine[];
  couponCode: string;
  addVariant: (line: Omit<CartVariantLine, 'kind'>) => void;
  addBundle: (line: Omit<CartBundleLine, 'kind'>) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setCoupon: (code: string) => void;
}

export function lineKey(line: CartLine): string {
  return line.kind === 'variant' ? `v:${line.variantId}` : `b:${line.bundleId}`;
}

export function countItems(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

/** Lo que el carrito manda a la API para cotizar o pedir. */
export function toQuotePayload(lines: readonly CartLine[]) {
  return {
    items: lines
      .filter((line): line is CartVariantLine => line.kind === 'variant')
      .map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
    bundles: lines
      .filter((line): line is CartBundleLine => line.kind === 'bundle')
      .map((line) => ({ bundleId: line.bundleId, quantity: line.quantity })),
  };
}

const MAX_PER_LINE = 20;

function upsert(lines: CartLine[], incoming: CartLine): CartLine[] {
  const key = lineKey(incoming);
  const existing = lines.find((line) => lineKey(line) === key);
  if (!existing) return [...lines, incoming];
  return lines.map((line) =>
    lineKey(line) === key
      ? { ...line, quantity: Math.min(MAX_PER_LINE, line.quantity + incoming.quantity) }
      : line,
  );
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      couponCode: '',
      addVariant: (line) =>
        set((state) => ({ lines: upsert(state.lines, { ...line, kind: 'variant' }) })),
      addBundle: (line) =>
        set((state) => ({ lines: upsert(state.lines, { ...line, kind: 'bundle' }) })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((line) => lineKey(line) !== key)
              : state.lines.map((line) =>
                  lineKey(line) === key
                    ? { ...line, quantity: Math.min(MAX_PER_LINE, quantity) }
                    : line,
                ),
        })),
      remove: (key) =>
        set((state) => ({ lines: state.lines.filter((line) => lineKey(line) !== key) })),
      clear: () => set({ lines: [], couponCode: '' }),
      setCoupon: (code) => set({ couponCode: code.trim().toUpperCase() }),
    }),
    { name: 'fitme-cart' },
  ),
);

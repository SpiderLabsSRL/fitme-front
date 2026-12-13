import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client.js';
import type { Fulfillment, PlacedOrder, Quote } from '@/shared/api/types.js';
import { toQuotePayload, type CartLine } from '@/features/cart/cart.store.js';

export interface CheckoutContact {
  name: string;
  phone: string;
  fulfillment: Fulfillment;
  city: string;
  address: string;
  note: string;
}

export function useQuote(lines: readonly CartLine[], couponCode: string, phone: string) {
  const payload = { ...toQuotePayload(lines), couponCode: couponCode || null, phone: phone || null };
  return useQuery({
    queryKey: ['shop', 'quote', payload],
    queryFn: () => api.post<Quote>('/api/shop/quote', payload),
    enabled: lines.length > 0,
  });
}

export function usePlaceOrder() {
  return useMutation({
    mutationFn: (input: { lines: readonly CartLine[]; couponCode: string } & CheckoutContact) =>
      api.post<PlacedOrder>('/api/shop/orders', {
        ...toQuotePayload(input.lines),
        couponCode: input.couponCode || null,
        name: input.name || null,
        phone: input.phone || null,
        fulfillment: input.fulfillment,
        city: input.city || null,
        address: input.address || null,
        note: input.note || null,
      }),
  });
}

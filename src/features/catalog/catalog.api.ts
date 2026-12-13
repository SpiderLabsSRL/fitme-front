import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client.js';
import type {
  Paged,
  PublicBundle,
  PublicProduct,
  StoreInfo,
  TrackedOrder,
} from '@/shared/api/types.js';

export interface CatalogFilters {
  category?: string;
  search?: string;
  onlyDiscounted?: boolean;
}

function toQueryString(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  if (filters.onlyDiscounted) params.set('onlyDiscounted', 'true');
  params.set('includeSoldOut', 'true');
  return params.toString();
}

export function useProducts(filters: CatalogFilters) {
  return useQuery({
    queryKey: ['shop', 'products', filters],
    queryFn: ({ signal }) =>
      api.get<Paged<PublicProduct>>(`/api/shop/products?${toQueryString(filters)}`, signal),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['shop', 'product', slug],
    queryFn: ({ signal }) => api.get<PublicProduct>(`/api/shop/products/${slug}`, signal),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['shop', 'categories'],
    queryFn: ({ signal }) =>
      api.get<{ items: { id: string; name: string; slug: string }[] }>(
        '/api/shop/categories',
        signal,
      ),
    staleTime: 5 * 60_000,
  });
}

export function useBundles() {
  return useQuery({
    queryKey: ['shop', 'bundles'],
    queryFn: ({ signal }) => api.get<{ items: PublicBundle[] }>('/api/shop/bundles', signal),
  });
}

export function useStoreInfo() {
  return useQuery({
    queryKey: ['shop', 'store'],
    queryFn: ({ signal }) => api.get<StoreInfo>('/api/shop/store', signal),
    staleTime: 10 * 60_000,
  });
}

export function useTrackedOrder(code: string) {
  return useQuery({
    queryKey: ['shop', 'order', code],
    queryFn: ({ signal }) => api.get<TrackedOrder>(`/api/shop/orders/${code}`, signal),
    enabled: code.length > 0,
    retry: false,
  });
}

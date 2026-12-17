import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, request } from '@/shared/api/client.js';
import type {
  AdminBundle,
  AdminOrder,
  AdminProduct,
  AgingBatch,
  Coupon,
  CustomerSummary,
  Discount,
  Paged,
  Quote,
} from '@/shared/api/types.js';

const A = '/api/admin';

export interface Taxonomy {
  id: string;
  name: string;
  hex?: string;
  slug?: string;
  position?: number;
  isVisible?: boolean;
}

function useInvalidate(...keys: string[]) {
  const queryClient = useQueryClient();
  return () => keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
}

// ─────────────── Prendas ───────────────

export function useAdminProducts(search = '', includeArchived = false) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (includeArchived) params.set('includeArchived', 'true');
  return useQuery({
    queryKey: ['admin', 'products', search, includeArchived],
    queryFn: () => api.get<{ items: AdminProduct[] }>(`${A}/products?${params}`),
  });
}

export function useAdminProduct(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: () => api.get<AdminProduct>(`${A}/products/${id}`),
    enabled: Boolean(id),
  });
}

export function useSaveProduct(id?: string) {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (body: unknown) =>
      id ? api.patch<AdminProduct>(`${A}/products/${id}`, body) : api.post<AdminProduct>(`${A}/products`, body),
    onSuccess: invalidate,
  });
}

export function useSetProductVisibility() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { id: string; isVisible: boolean }) =>
      api.patch<AdminProduct>(`${A}/products/${input.id}/visibility`, { isVisible: input.isVisible }),
    onSuccess: invalidate,
  });
}

export function useSetVariantVisibility() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { id: string; isVisible: boolean }) =>
      api.patch<AdminProduct>(`${A}/variants/${input.id}/visibility`, { isVisible: input.isVisible }),
    onSuccess: invalidate,
  });
}

export function useArchiveProduct() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`${A}/products/${id}`),
    onSuccess: invalidate,
  });
}

export function useUnarchiveProduct() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.post<void>(`${A}/products/${id}/unarchive`, {}),
    onSuccess: invalidate,
  });
}

export function useUploadImage() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { productId: string; colorId?: string | null; alt?: string; file: File }) => {
      const form = new FormData();
      form.append('file', input.file);
      form.append('productId', input.productId);
      if (input.colorId) form.append('colorId', input.colorId);
      if (input.alt) form.append('alt', input.alt);
      return request<unknown>(`${A}/images`, { method: 'POST', body: form });
    },
    onSuccess: invalidate,
  });
}

export function useDeleteImage() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`${A}/images/${id}`),
    onSuccess: invalidate,
  });
}

// ─────────────── Vocabulario ───────────────

export function useColors() {
  return useQuery({
    queryKey: ['admin', 'colors'],
    queryFn: () => api.get<{ items: Taxonomy[] }>(`${A}/colors`),
  });
}

export function useSizes() {
  return useQuery({
    queryKey: ['admin', 'sizes'],
    queryFn: () => api.get<{ items: Taxonomy[] }>(`${A}/sizes`),
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get<{ items: Taxonomy[] }>(`${A}/categories`),
  });
}

export function useCreateColor() {
  const invalidate = useInvalidate('admin');
  return useMutation({
    mutationFn: (input: { name: string; hex: string }) => api.post<Taxonomy>(`${A}/colors`, input),
    onSuccess: invalidate,
  });
}

export function useCreateSize() {
  const invalidate = useInvalidate('admin');
  return useMutation({
    mutationFn: (input: { name: string; position: number }) =>
      api.post<Taxonomy>(`${A}/sizes`, input),
    onSuccess: invalidate,
  });
}

export function useCreateCategory() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { name: string; position: number }) =>
      api.post<Taxonomy>(`${A}/categories`, input),
    onSuccess: invalidate,
  });
}

// ─────────────── Pedidos ───────────────

export interface OrderFilters {
  status?: string;
  channel?: string;
  phone?: string;
  code?: string;
  page?: number;
}

export function useAdminOrders(filters: OrderFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  return useQuery({
    queryKey: ['admin', 'orders', filters],
    queryFn: () => api.get<Paged<AdminOrder>>(`${A}/orders?${params}`),
  });
}

export function useAdminOrder(code: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'order', code],
    queryFn: () => api.get<AdminOrder & { whatsappUrl: string | null }>(`${A}/orders/${code}`),
    enabled: Boolean(code),
  });
}

export function useCompleteOrder() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.post<AdminOrder>(`${A}/orders/${id}/complete`),
    onSuccess: invalidate,
  });
}

export function useCancelOrder() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { id: string; reason: string; note?: string }) =>
      api.post<AdminOrder>(`${A}/orders/${input.id}/cancel`, {
        reason: input.reason,
        note: input.note,
      }),
    onSuccess: invalidate,
  });
}

export function useReplaceOrderItems() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { id: string; items: { variantId: string; quantity: number }[] }) =>
      api.put<AdminOrder>(`${A}/orders/${input.id}/items`, { items: input.items, bundles: [] }),
    onSuccess: invalidate,
  });
}

export function useAdminQuote() {
  return useMutation({
    mutationFn: (input: { items: { variantId: string; quantity: number }[] }) =>
      api.post<Quote>(`${A}/orders/quote`, { ...input, bundles: [] }),
  });
}

export function useRegisterSale() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (body: unknown) => api.post<AdminOrder & { code: string }>(`${A}/sales`, body),
    onSuccess: invalidate,
  });
}

// ─────────────── Inventario ───────────────

export function useReceiveBatch() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: {
      variantId: string;
      quantity: number;
      receivedAt?: string;
      unitCostCents?: number | null;
      note?: string;
    }) => api.post<unknown>(`${A}/inventory/batches`, input),
    onSuccess: invalidate,
  });
}

export function useAdjustStock() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { variantId: string; delta: number; reason: string }) =>
      api.post<unknown>(`${A}/inventory/adjustments`, input),
    onSuccess: invalidate,
  });
}

export function useAging(days: number | null) {
  return useQuery({
    queryKey: ['admin', 'aging', days],
    queryFn: () =>
      api.get<{ thresholdDays: number; items: AgingBatch[] }>(
        `${A}/inventory/aging${days ? `?days=${days}` : ''}`,
      ),
  });
}

// ─────────────── Precios ───────────────

export function useDiscounts() {
  return useQuery({
    queryKey: ['admin', 'discounts'],
    queryFn: () => api.get<{ items: Discount[] }>(`${A}/discounts`),
  });
}

export function useSaveDiscount(id?: string) {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (body: unknown) =>
      id ? api.put<Discount>(`${A}/discounts/${id}`, body) : api.post<Discount>(`${A}/discounts`, body),
    onSuccess: invalidate,
  });
}

export function useSetDiscountActive() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { id: string; isActive: boolean }) =>
      api.patch<Discount>(`${A}/discounts/${input.id}/active`, { isActive: input.isActive }),
    onSuccess: invalidate,
  });
}

export function useDeleteDiscount() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`${A}/discounts/${id}`),
    onSuccess: invalidate,
  });
}

export function useDiscountAging() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (input: { name: string; percent: number; variantIds: string[] }) =>
      api.post<Discount>(`${A}/discounts/aging`, input),
    onSuccess: invalidate,
  });
}

export function useAdminBundles() {
  return useQuery({
    queryKey: ['admin', 'bundles'],
    queryFn: () => api.get<{ items: AdminBundle[] }>(`${A}/bundles`),
  });
}

export function useSaveBundle(id?: string) {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (body: unknown) =>
      id ? api.put<AdminBundle>(`${A}/bundles/${id}`, body) : api.post<AdminBundle>(`${A}/bundles`, body),
    onSuccess: invalidate,
  });
}

export function useDeleteBundle() {
  const invalidate = useInvalidate('admin', 'shop');
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`${A}/bundles/${id}`),
    onSuccess: invalidate,
  });
}

export function useCoupons() {
  return useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: () => api.get<{ items: Coupon[] }>(`${A}/coupons`),
  });
}

export function useSaveCoupon() {
  const invalidate = useInvalidate('admin');
  return useMutation({
    mutationFn: (body: unknown) => api.post<Coupon>(`${A}/coupons`, body),
    onSuccess: invalidate,
  });
}

export function useToggleCoupon() {
  const invalidate = useInvalidate('admin');
  return useMutation({
    mutationFn: (input: { id: string; isActive: boolean }) =>
      api.patch<Coupon>(`${A}/coupons/${input.id}`, { isActive: input.isActive }),
    onSuccess: invalidate,
  });
}

// ─────────────── Clientes y configuración ───────────────

export function useCustomers(search: string, minCompletedOrders: number) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (minCompletedOrders > 0) params.set('minCompletedOrders', String(minCompletedOrders));
  return useQuery({
    queryKey: ['admin', 'customers', search, minCompletedOrders],
    queryFn: () => api.get<Paged<CustomerSummary>>(`${A}/customers?${params}`),
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => api.get<Record<string, unknown>>(`${A}/settings`),
  });
}

/**
 * Toda la pantalla de configuración en un pedido.
 *
 * Antes se guardaba clave por clave: trece escrituras, cada una invalidando
 * el panel entero y volviendo a leer colores, tallas y categorías que no
 * habían cambiado. Con el panel y la API en dominios distintos cada pedido
 * paga además su preflight, así que un botón movía casi noventa solicitudes.
 *
 * La respuesta trae la configuración ya guardada, así que no hace falta
 * volver a leerla: se deja puesta y listo.
 */
export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Record<string, unknown>) =>
      api.put<Record<string, unknown>>(`${A}/settings`, values),
    onSuccess: (settings) => {
      queryClient.setQueryData(['admin', 'settings'], settings);
      // La tienda sí cambia de aspecto: su consulta queda para refrescar.
      queryClient.invalidateQueries({ queryKey: ['shop'] });
    },
  });
}

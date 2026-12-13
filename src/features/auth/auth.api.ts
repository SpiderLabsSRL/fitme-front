import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client.js';
import type { Principal } from '@/shared/api/types.js';

export function useSession() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => api.get<{ principal: Principal }>('/api/auth/me'),
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      api.post<{ principal: Principal }>('/api/auth/login', input),
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>('/api/auth/logout'),
    onSuccess: () => queryClient.clear(),
  });
}

/** Misma regla que en el backend: el administrador puede todo. */
export function can(principal: Principal | undefined, permission: string): boolean {
  if (!principal) return false;
  return principal.grantsAll || principal.permissions.includes(permission);
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client.js';
import { clearToken, saveToken } from '@/shared/api/token.js';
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
      api.post<{ token: string; principal: Principal }>('/api/auth/login', input),
    onSuccess: (data) => {
      // Sin esto la sesión depende sólo de la cookie, que no sobrevive a un
      // panel y una API en dominios distintos.
      saveToken(data.token);
      queryClient.setQueryData(['auth', 'me'], { principal: data.principal });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>('/api/auth/logout'),
    onSuccess: () => {
      clearToken();
      queryClient.clear();
    },
  });
}

/** Misma regla que en el backend: el administrador puede todo. */
export function can(principal: Principal | undefined, permission: string): boolean {
  if (!principal) return false;
  return principal.grantsAll || principal.permissions.includes(permission);
}

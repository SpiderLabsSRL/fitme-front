import type { ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { TemaContext } from '@/themes/context.js';
import { tema as temaPorDefecto } from '@/themes/nordico/index.js';
import type { Tema } from '@/themes/contract.js';

/**
 * Monta una pantalla con todo lo que espera encontrar arriba. El tema se
 * pasa a mano en vez de cargarse: una prueba no debería depender de un
 * import dinámico, y así la suite de conformidad puede montar la misma
 * pantalla con cada tema.
 */
export function renderWithProviders(ui: ReactElement, route = '/', tema: Tema = temaPorDefecto) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <TemaContext.Provider value={tema}>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </TemaContext.Provider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper });
}

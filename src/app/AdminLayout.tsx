import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { can, useLogout, useSession } from '@/features/auth/auth.api.js';
import { useStoreInfo } from '@/features/catalog/catalog.api.js';
import { useNombreDeTienda, useTituloDeTienda } from '@/features/catalog/store-name.js';
import { useColoresDeTienda } from '@/themes/marca.js';
import { Spinner } from '@/shared/ui/Feedback.js';
import { LoginPage } from '@/pages/admin/LoginPage.js';

const SECTIONS = [
  { to: '/admin', label: 'Resumen', permission: 'orders:read', end: true },
  { to: '/admin/pedidos', label: 'Pedidos', permission: 'orders:read', end: false },
  { to: '/admin/venta', label: 'Registrar venta', permission: 'sales:register', end: false },
  { to: '/admin/prendas', label: 'Prendas', permission: 'products:read', end: false },
  { to: '/admin/inventario', label: 'Inventario', permission: 'inventory:read', end: false },
  { to: '/admin/stock-antiguo', label: 'Stock antiguo', permission: 'inventory:read', end: false },
  { to: '/admin/descuentos', label: 'Descuentos', permission: 'discounts:read', end: false },
  { to: '/admin/conjuntos', label: 'Conjuntos', permission: 'discounts:read', end: false },
  { to: '/admin/cupones', label: 'Cupones', permission: 'coupons:read', end: false },
  { to: '/admin/clientes', label: 'Clientes', permission: 'customers:read', end: false },
  { to: '/admin/configuracion', label: 'Configuración', permission: 'settings:read', end: false },
];

export function AdminLayout() {
  const session = useSession();
  const nombre = useNombreDeTienda();
  useTituloDeTienda('Panel');
  // El panel también es de la tienda: su nombre y su color.
  useColoresDeTienda(useStoreInfo().data);
  const logout = useLogout();
  const navigate = useNavigate();

  if (session.isPending) {
    return (
      <div className="grid min-h-dvh place-items-center bg-panel">
        <Spinner label="Abriendo el panel" />
      </div>
    );
  }

  if (session.isError || !session.data) return <LoginPage />;

  const principal = session.data.principal;
  const visible = SECTIONS.filter((section) => can(principal, section.permission));

  return (
    <div className="min-h-dvh bg-panel text-panel-ink">
      <header className="border-b border-panel-line bg-white">
        <div className="flex items-center justify-between px-5 py-3">
          <div className="flex items-baseline gap-3">
            <span className="text-lg font-extrabold tracking-tighter text-[color:var(--color-marca-legible,var(--color-pink-deep))]">
              {nombre}
            </span>
            <span className="text-xs text-panel-muted">Panel</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-panel-muted">
              {principal.name} · {principal.roleName}
            </span>
            <button
              type="button"
              className="font-semibold text-panel-ink hover:text-berry"
              onClick={async () => {
                await logout.mutateAsync();
                navigate('/admin');
              }}
            >
              Salir
            </button>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 text-sm">
          {visible.map((section) => (
            <NavLink
              key={section.to}
              to={section.to}
              end={section.end}
              className={({ isActive }) =>
                `whitespace-nowrap px-3 py-1.5 ${
                  isActive
                    ? 'bg-panel-ink text-white'
                    : 'text-panel-muted hover:bg-panel-line/60 hover:text-panel-ink'
                }`
              }
            >
              {section.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="px-5 py-6">
        <Outlet />
      </main>
    </div>
  );
}

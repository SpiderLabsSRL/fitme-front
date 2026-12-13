import { createBrowserRouter } from 'react-router-dom';
import { StoreLayout } from './StoreLayout.js';
import { AdminLayout } from './AdminLayout.js';
import { HomePage } from '@/pages/store/HomePage.js';
import { ProductPage } from '@/pages/store/ProductPage.js';
import { CartPage } from '@/pages/store/CartPage.js';
import { CheckoutPage } from '@/pages/store/CheckoutPage.js';
import { OrderPage } from '@/pages/store/OrderPage.js';
import { AboutPage } from '@/pages/store/AboutPage.js';
import { BundlesPage } from '@/pages/store/BundlesPage.js';
import { DashboardPage } from '@/pages/admin/DashboardPage.js';
import { OrdersPage } from '@/pages/admin/OrdersPage.js';
import { ManualSalePage } from '@/pages/admin/ManualSalePage.js';
import { ProductsPage } from '@/pages/admin/ProductsPage.js';
import { ProductEditorPage } from '@/pages/admin/ProductEditorPage.js';
import { InventoryPage } from '@/pages/admin/InventoryPage.js';
import { AgingPage } from '@/pages/admin/AgingPage.js';
import { DiscountsPage } from '@/pages/admin/DiscountsPage.js';
import { BundlesAdminPage } from '@/pages/admin/BundlesAdminPage.js';
import { CouponsPage } from '@/pages/admin/CouponsPage.js';
import { CustomersPage } from '@/pages/admin/CustomersPage.js';
import { SettingsPage } from '@/pages/admin/SettingsPage.js';
import { NotFoundPage } from '@/pages/store/NotFoundPage.js';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <StoreLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'prenda/:slug', element: <ProductPage /> },
      { path: 'conjuntos', element: <BundlesPage /> },
      { path: 'carrito', element: <CartPage /> },
      { path: 'pedido', element: <CheckoutPage /> },
      { path: 'pedido/:code', element: <OrderPage /> },
      { path: 'seguimiento', element: <OrderPage /> },
      { path: 'nosotros', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'pedidos', element: <OrdersPage /> },
      { path: 'venta', element: <ManualSalePage /> },
      { path: 'prendas', element: <ProductsPage /> },
      { path: 'prendas/nueva', element: <ProductEditorPage /> },
      { path: 'prendas/:id', element: <ProductEditorPage /> },
      { path: 'inventario', element: <InventoryPage /> },
      { path: 'stock-antiguo', element: <AgingPage /> },
      { path: 'descuentos', element: <DiscountsPage /> },
      { path: 'conjuntos', element: <BundlesAdminPage /> },
      { path: 'cupones', element: <CouponsPage /> },
      { path: 'clientes', element: <CustomersPage /> },
      { path: 'configuracion', element: <SettingsPage /> },
    ],
  },
]);

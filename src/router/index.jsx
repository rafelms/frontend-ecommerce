import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from '../components/shared/ProtectedRoute';
import CustomerLayout from '../components/layout/CustomerLayout';
import AdminLayout from '../components/layout/AdminLayout';

// Public Pages
import HomePage from '../pages/public/HomePage';
import ProductListPage from '../pages/public/ProductListPage';
import ProductDetailPage from '../pages/public/ProductDetailPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';

// Customer Pages
import CheckoutPage from '../pages/customer/CheckoutPage';
import OrdersPage from '../pages/customer/OrdersPage';
import OrderDetailPage from '../pages/customer/OrderDetailPage';
import ProfilePage from '../pages/customer/ProfilePage';

// Admin Pages
import DashboardPage from '../pages/admin/DashboardPage';
import AdminProductsPage from '../pages/admin/ProductsPage';
import ProductFormPage from '../pages/admin/ProductFormPage';
import AdminOrdersPage from '../pages/admin/OrdersPage';
import AdminOrderDetailPage from '../pages/admin/OrderDetailPage';
import UsersPage from '../pages/admin/UsersPage';
import UserDetailPage from '../pages/admin/UserDetailPage';
import CategoriesPage from '../pages/admin/CategoriesPage';
import CouponsPage from '../pages/admin/CouponsPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'produtos', element: <ProductListPage /> },
      { path: 'produtos/:slug', element: <ProductDetailPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'cadastro', element: <RegisterPage /> },
      
      // Customer Protected
      { path: 'checkout', element: <ProtectedRoute><CheckoutPage /></ProtectedRoute> },
      { path: 'meus-pedidos', element: <ProtectedRoute><OrdersPage /></ProtectedRoute> },
      { path: 'meus-pedidos/:id', element: <ProtectedRoute><OrderDetailPage /></ProtectedRoute> },
      { path: 'minha-conta', element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },
    ]
  },
  {
    path: '/admin',
    element: <ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'produtos', element: <AdminProductsPage /> },
      { path: 'produtos/novo', element: <ProductFormPage /> },
      { path: 'produtos/:id', element: <ProductFormPage /> },
      { path: 'pedidos', element: <AdminOrdersPage /> },
      { path: 'pedidos/:id', element: <AdminOrderDetailPage /> },
      { path: 'clientes', element: <UsersPage /> },
      { path: 'clientes/:id', element: <UserDetailPage /> },
      { path: 'categorias', element: <CategoriesPage /> },
      { path: 'cupons', element: <CouponsPage /> },
    ]
  }
]);

export default router;

import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { StoreLayout } from './components/layout/StoreLayout'
import { AdminLayout } from './components/layout/AdminLayout'
import { Toaster } from './components/ui/Toaster'
import { PageLoader } from './components/ui/Spinner'
import { useAuth } from './context/AuthContext'
import { HomePage } from './pages/storefront/HomePage'
import { ShopPage } from './pages/storefront/ShopPage'
import { SearchPage } from './pages/storefront/SearchPage'
import { ProductPage } from './pages/storefront/ProductPage'
import { CartPage } from './pages/storefront/CartPage'
import { CheckoutPage } from './pages/storefront/CheckoutPage'
import { ConfirmationPage } from './pages/storefront/ConfirmationPage'
import { OrdersPage } from './pages/storefront/OrdersPage'
import { OrderDetailPage } from './pages/storefront/OrderDetailPage'
import { AccountPage } from './pages/storefront/AccountPage'
import { LoginPage } from './pages/storefront/LoginPage'
import { RegisterPage } from './pages/storefront/RegisterPage'
import { NotFoundPage } from './pages/storefront/NotFoundPage'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminProducts } from './pages/admin/AdminProducts'
import { AdminCategories } from './pages/admin/AdminCategories'
import { AdminOrders } from './pages/admin/AdminOrders'
import { AdminOrderDetail } from './pages/admin/AdminOrderDetail'
import { AdminPromotions } from './pages/admin/AdminPromotions'
import { AdminUsers } from './pages/admin/AdminUsers'

function RequireAuth({ children }: { children: ReactNode }) {
  const { account, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <PageLoader />
  if (!account) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <>{children}</>
}

function RequireStaff({ children, adminOnly }: { children: ReactNode; adminOnly?: boolean }) {
  const { account, isAdmin, isStaff, ready } = useAuth()

  if (!ready) return <PageLoader />
  if (!account) return <Navigate to="/login?next=/admin" replace />
  if (!isStaff || (adminOnly && !isAdmin)) return <Navigate to="/" replace />
  return <>{children}</>
}

export function App() {
  return (
    <>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/:categoryId" element={<ShopPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="product/:productId" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route
            path="checkout"
            element={
              <RequireAuth>
                <CheckoutPage />
              </RequireAuth>
            }
          />
          <Route
            path="orders"
            element={
              <RequireAuth>
                <OrdersPage />
              </RequireAuth>
            }
          />
          <Route
            path="orders/:orderId"
            element={
              <RequireAuth>
                <OrderDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="order/:orderId/confirmation"
            element={
              <RequireAuth>
                <ConfirmationPage />
              </RequireAuth>
            }
          />
          <Route
            path="account"
            element={
              <RequireAuth>
                <AccountPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:orderId" element={<AdminOrderDetail />} />
          <Route
            path="promotions"
            element={
              <RequireStaff adminOnly>
                <AdminPromotions />
              </RequireStaff>
            }
          />
          <Route
            path="users"
            element={
              <RequireStaff adminOnly>
                <AdminUsers />
              </RequireStaff>
            }
          />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}

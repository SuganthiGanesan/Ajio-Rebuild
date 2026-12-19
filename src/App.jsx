import { Navigate, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ImageSearchResults from './features/image-search/ImageSearchResults';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import ProfilePage from './pages/ProfilePage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import StagePlaceholderPage from './pages/StagePlaceholderPage';
import ProtectedRoute from './features/auth/ProtectedRoute';
import useAuthSync from './hooks/useAuthSync';

export default function App() {
  useAuthSync();

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListingPage mode="all" />} />
        <Route path="/image-search" element={<ImageSearchResults />} />
        <Route path="/categories/:department" element={<ProductListingPage mode="department" />} />
        <Route path="/category/:slug" element={<ProductListingPage mode="category" />} />
        <Route path="/brands" element={<ProductListingPage mode="brands" />} />
        <Route path="/brand/:slug" element={<ProductListingPage mode="brand" />} />
        <Route path="/collections" element={<ProductListingPage mode="collections" />} />
        <Route path="/collection/:slug" element={<ProductListingPage mode="collection" />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/cart/bag" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/cart/checkout" element={<Navigate to="/checkout" replace />} />
          <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
        </Route>

        <Route path="/order-tracking" element={<Navigate to="/orders" replace />} />
        <Route
          path="*"
          element={
            <StagePlaceholderPage
              title="Page Not Found"
              stageHint="The requested route does not match any storefront page."
            />
          }
        />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
      </Route>
    </Routes>
  );
}

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';
import { SpotlightPopup } from './components/SpotlightPopup';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomePage } from './pages/HomePage';
import { WomenPage } from './pages/WomenPage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { WishlistPage } from './pages/WishlistPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AdminLayout } from './pages/admin/AdminLayout';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const StorefrontLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col page-surface text-[#1F1A1D] pb-16 md:pb-0">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <CartDrawer />
    <SpotlightPopup />
    <MobileBottomNav />
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route
                path="/"
                element={
                  <StorefrontLayout>
                    <HomePage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/women"
                element={
                  <StorefrontLayout>
                    <WomenPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/shop"
                element={
                  <StorefrontLayout>
                    <ShopPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <StorefrontLayout>
                    <ProductDetailPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/cart"
                element={
                  <StorefrontLayout>
                    <CartPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <StorefrontLayout>
                    <WishlistPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/checkout"
                element={
                  <StorefrontLayout>
                    <CheckoutPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/account"
                element={
                  <StorefrontLayout>
                    <AccountPage />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/track-order"
                element={
                  <StorefrontLayout>
                    <TrackOrderPage />
                  </StorefrontLayout>
                }
              />
              <Route path="/admin/*" element={<AdminLayout />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

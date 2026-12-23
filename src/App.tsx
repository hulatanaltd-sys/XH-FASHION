import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary storefront routes & the entire Admin Control Panel
// so visitors opening the published store download a minimal initial bundle.
const SpotlightPopup = lazy(() =>
  import('./components/SpotlightPopup').then((m) => ({ default: m.SpotlightPopup }))
);
const WomenPage = lazy(() => import('./pages/WomenPage').then((m) => ({ default: m.WomenPage })));
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <div className="h-9 w-56 rounded-2xl skeleton" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="aspect-[4/5] rounded-2xl skeleton" />
      ))}
    </div>
  </div>
);

const StorefrontLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col page-surface text-[#1F1A1D] pb-16 md:pb-0">
    <Navbar />
    <main className="flex-1">
      <Suspense fallback={<PageFallback />}>{children}</Suspense>
    </main>
    <Footer />
    <CartDrawer />
    <Suspense fallback={null}>
      <SpotlightPopup />
    </Suspense>
    <MobileBottomNav />
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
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
              <Route
                path="/admin/*"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <AdminLayout />
                  </Suspense>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          <ToastContainer />
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}

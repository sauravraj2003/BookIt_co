import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ThemeProvider } from '@/lib/theme';

// Route imports — lazy loaded for code splitting
import { lazy, Suspense } from 'react';

const Landing = lazy(() => import('./routes/index.jsx'));
const SignIn = lazy(() => import('./routes/signin.jsx'));
const Register = lazy(() => import('./routes/register.jsx'));
const Home = lazy(() => import('./routes/home.jsx'));
const Barbers = lazy(() => import('./routes/barbers.jsx'));
const BarberCollections = lazy(() => import('./routes/barber-collections.jsx'));
const VendorDetail = lazy(() => import('./routes/vendor.$id.jsx'));
const CanteenDetail = lazy(() => import('./routes/canteen.$id.jsx'));
const CollectionsIndex = lazy(() => import('./routes/collections.index.jsx'));
const CollectionDetail = lazy(() => import('./routes/collections.$slug.jsx'));
const Cart = lazy(() => import('./routes/cart.jsx'));
const Checkout = lazy(() => import('./routes/checkout.jsx'));
const Orders = lazy(() => import('./routes/orders.jsx'));
const OrderConfirmation = lazy(() => import('./routes/order.confirmation.jsx'));
const OrderTracking = lazy(() => import('./routes/order.tracking.jsx'));
const OrderPickup = lazy(() => import('./routes/order.pickup.jsx'));
const Track = lazy(() => import('./routes/track.jsx'));
const Profile = lazy(() => import('./routes/profile.jsx'));
const Notifications = lazy(() => import('./routes/notifications.jsx'));
const Rewards = lazy(() => import('./routes/rewards.jsx'));
const ReviewsPage = lazy(() => import('./routes/reviews.$id.jsx'));
const ItemPage = lazy(() => import('./routes/item.$itemId.jsx'));
const Admin = lazy(() => import('./routes/admin.jsx'));
const Merchant = lazy(() => import('./routes/merchant.jsx'));
const MerchantAnalytics = lazy(() => import('./routes/merchant.analytics.jsx'));
const BarberAnalytics = lazy(() => import('./routes/barber.analytics.jsx'));
const NotFound = lazy(() => import('./routes/not-found.jsx'));
const Unauthorized = lazy(() => import('./routes/unauthorized.jsx'));

import { ProtectedRoute } from '@/components/common/ProtectedRoute';

function PageLoader() {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
      <div className="size-8 rounded-full border-2 border-zinc-900 border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/register" element={<Register />} />
              <Route path="/home" element={<Home />} />
              <Route path="/barbers" element={<Barbers />} />
              <Route path="/barber-collections" element={<BarberCollections />} />
              <Route path="/vendor/:id" element={<VendorDetail />} />
              <Route path="/canteen/:id" element={<CanteenDetail />} />
              <Route path="/collections" element={<CollectionsIndex />} />
              <Route path="/collections/:slug" element={<CollectionDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/item/:itemId" element={<ItemPage />} />
              <Route path="/rewards" element={<Rewards />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/reviews/:id" element={<ReviewsPage />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/order/confirmation" element={<OrderConfirmation />} />
              <Route path="/order/tracking" element={<OrderTracking />} />
              <Route path="/order/pickup" element={<OrderPickup />} />

              {/* Requires login */}
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/track" element={<ProtectedRoute><Track /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

              {/* Merchant-only */}
              <Route path="/merchant" element={<ProtectedRoute allowedRoles={['merchant', 'admin']}><Merchant /></ProtectedRoute>} />
              <Route path="/merchant/analytics" element={<ProtectedRoute allowedRoles={['merchant', 'admin']}><MerchantAnalytics /></ProtectedRoute>} />
              <Route path="/barber/analytics" element={<ProtectedRoute allowedRoles={['merchant', 'admin']}><BarberAnalytics /></ProtectedRoute>} />

              {/* Admin-only */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Admin /></ProtectedRoute>} />

              {/* Errors */}
              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Toaster richColors position="top-center" />
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

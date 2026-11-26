import { Component, lazy, Suspense } from "react";
import MainLayout from "./layouts/DefaultLayout";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

const HomePage = lazy(() => import("./pages/Home"));
const AboutPage = lazy(() => import("./pages/About"));
const ChefsSpecialsPage = lazy(() => import("./pages/ChefsSpecials"));
const FAQsPage = lazy(() => import("./pages/FAQs"));
const ContactPage = lazy(() => import("./pages/Contact"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfService"));
const NotFoundPage = lazy(() => import("./pages/NotFound"));
const FeaturedPage = lazy(() => import("./pages/Featured"));
const MenuPage = lazy(() => import("./pages/Menu"));
const MealDetailsPage = lazy(() => import("./pages/MealDetails"));
const CartPage = lazy(() => import("./pages/Cart"));
const CheckoutPage = lazy(() => import("./pages/Checkout"));
const BookTablePage = lazy(() => import("./pages/BookTable"));
const ReservationConfirmationPage = lazy(() =>
  import("./pages/ReservationConfirmation"),
);
const OrderConfirmationPage = lazy(() =>
  import("./pages/OrderConfirmation"),
);
const AccountLayout = lazy(() => import("./layouts/AccountLayout"));
const ProfilePage = lazy(() => import("./pages/account/Profile"));
const OrdersPage = lazy(() => import("./pages/account/Orders"));
const OrderDetailsPage = lazy(() => import("./pages/account/OrderDetails"));
const WishlistPage = lazy(() => import("./pages/account/Wishlist"));
const BookingsPage = lazy(() => import("./pages/account/Bookings"));
const BookingDetailsPage = lazy(() =>
  import("./pages/account/BookingDetails"),
);
const AddressesPage = lazy(() => import("./pages/account/Addresses"));
const SettingsPage = lazy(() => import("./pages/account/Settings"));

class RouteErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-16 text-center"
          role="alert"
        >
          <h1 className="text-2xl font-bold text-emerald-950">
            This page could not be loaded
          </h1>
          <p className="mt-3 max-w-md text-gray-600">
            Please try again or return to the Bukka homepage.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#083324] px-5 py-3 text-sm font-semibold text-white"
            >
              Try again
            </button>
            <Link
              to="/"
              className="rounded-full border border-emerald-200 px-5 py-3 text-sm font-semibold text-emerald-900"
            >
              Return home
            </Link>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

function RouteLoadingFallback() {
  return (
    <section
      className="flex min-h-[50vh] items-center justify-center px-4 py-16"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm font-semibold text-emerald-900">Loading page…</p>
    </section>
  );
}

function LazyRoutes() {
  const location = useLocation();

  return (
    <RouteErrorBoundary key={location.pathname}>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/chefs-specials" element={<ChefsSpecialsPage />} />
          <Route path="/faqs" element={<FAQsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/featured" element={<FeaturedPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:id" element={<MealDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/book-a-table" element={<BookTablePage />} />
          <Route
            path="/reservation-confirmation"
            element={<ReservationConfirmationPage />}
          />
          <Route
            path="/reservation-confirmation/:bookingId"
            element={<ReservationConfirmationPage />}
          />
          <Route
            path="/order-confirmation/:orderId"
            element={<OrderConfirmationPage />}
          />
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="bookings/:bookingId" element={<BookingDetailsPage />} />
            <Route path="addresses" element={<AddressesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <LazyRoutes />
      </MainLayout>
    </BrowserRouter>
  );
}

import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import OrderStatusBadge from "../../components/account/OrderStatusBadge";
import { getOrderById } from "../../utils/order";
import {
  formatNaira,
  formatOrderDate,
  formatOrderStatus,
} from "../../utils/orderFormatting";

const FALLBACK_IMAGE = "/images/smokeyJollofWithTurkey.png";

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-gray-900">{children}</dd>
    </div>
  );
}

function OrderNotFound() {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:p-8"
      aria-labelledby="order-not-found-heading"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2
        id="order-not-found-heading"
        className="mt-5 text-2xl font-bold text-emerald-950"
      >
        Order not found
      </h2>
      <p className="mx-auto mt-3 max-w-md text-gray-600">
        This order is not available in the saved order history for this browser.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/account/orders"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-800 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          Back to orders
        </Link>
        <Link
          to="/menu"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          Browse menu
        </Link>
      </div>
    </section>
  );
}

function OrderedItems({ items }) {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="ordered-items-heading"
    >
      <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <h2 id="ordered-items-heading" className="text-xl font-bold text-emerald-950">
          Ordered meals
        </h2>
        <span className="text-sm text-gray-500">
          {items.length} {items.length === 1 ? "meal" : "meals"}
        </span>
      </div>
      <ul className="mt-5 divide-y divide-gray-100">
        {items.map((item, index) => (
          <li
            key={item.mealId + "-" + String(index)}
            className="flex min-w-0 gap-4 py-4 first:pt-0 last:pb-0"
          >
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50/60 p-2">
              <img
                src={item.image || FALLBACK_IMAGE}
                alt={item.name}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 text-sm font-bold text-emerald-950">
                {item.name}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {formatNaira(item.unitPrice)} each
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Quantity: <span className="font-semibold text-gray-900">{item.quantity}</span>
              </p>
            </div>
            <p className="shrink-0 text-right text-sm font-extrabold text-gray-900">
              {formatNaira(item.itemSubtotal)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CustomerAndDelivery({ order }) {
  return (
    <>
      <section
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
        aria-labelledby="customer-details-heading"
      >
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <Phone className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 id="customer-details-heading" className="text-xl font-bold text-emerald-950">
            Customer details
          </h2>
        </div>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <DetailItem label="Full name">{order.customer.fullName}</DetailItem>
          <DetailItem label="Phone number">{order.customer.phone}</DetailItem>
          {order.customer.email && (
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-2 text-sm font-semibold text-gray-500">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email address
              </dt>
              <dd className="mt-1 break-words text-gray-900">{order.customer.email}</dd>
            </div>
          )}
        </dl>
      </section>

      <section
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
        aria-labelledby="delivery-details-heading"
      >
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <MapPin className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 id="delivery-details-heading" className="text-xl font-bold text-emerald-950">
            Delivery details
          </h2>
        </div>
        <address className="mt-5 space-y-1 text-sm not-italic text-gray-900">
          <p>{order.delivery.streetAddress}</p>
          <p>
            {order.delivery.city}, {order.delivery.state}
          </p>
          {order.delivery.deliveryInstructions && (
            <p className="pt-3 text-gray-600">
              <span className="font-semibold text-gray-800">
                Landmark or instructions:
              </span>{" "}
              {order.delivery.deliveryInstructions}
            </p>
          )}
        </address>
      </section>
    </>
  );
}

function PricingSummary({ order }) {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="pricing-summary-heading"
    >
      <h2 id="pricing-summary-heading" className="text-xl font-bold text-emerald-950">
        Pricing summary
      </h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4 text-gray-600">
          <dt>Subtotal</dt>
          <dd>{formatNaira(order.pricing.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 text-gray-600">
          <dt>Delivery fee</dt>
          <dd>{formatNaira(order.pricing.deliveryFee)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
          <dt>Total</dt>
          <dd>{formatNaira(order.pricing.total)}</dd>
        </div>
      </dl>
    </section>
  );
}

function PaymentDetails({ order }) {
  if (!order.paymentMethod && !order.paymentStatus) {
    return null;
  }

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="payment-details-heading"
    >
      <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
        <CreditCard className="h-5 w-5 text-emerald-700" aria-hidden="true" />
        <h2 id="payment-details-heading" className="text-xl font-bold text-emerald-950">
          Payment information
        </h2>
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        {order.paymentMethod && (
          <DetailItem label="Payment method">{order.paymentMethod}</DetailItem>
        )}
        {order.paymentStatus && (
          <DetailItem label="Payment status">
            {formatOrderStatus(order.paymentStatus)}
          </DetailItem>
        )}
      </dl>
    </section>
  );
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const order = getOrderById(orderId);

  if (!order) {
    return <OrderNotFound />;
  }

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-[#083324]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to orders
      </Link>

      <header className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
              Order reference
            </p>
            <h1 className="mt-1 break-all text-2xl font-extrabold text-emerald-950 sm:text-3xl">
              {order.orderNumber}
            </h1>
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-gray-500">
              <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
              {formatOrderDate(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </header>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]">
        <div className="min-w-0 space-y-6">
          <OrderedItems items={order.items} />
          <CustomerAndDelivery order={order} />
          <PaymentDetails order={order} />
        </div>
        <aside className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
          <PricingSummary order={order} />
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
            Historical prices and item details are shown from the saved order snapshot.
          </div>
        </aside>
      </div>
    </div>
  );
}

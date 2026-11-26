import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/SectionContainer";
import { formatNaira } from "../utils/currency";
import { getOrderById } from "../utils/order";

const FALLBACK_IMAGE = "/images/smokeyJollofWithTurkey.png";

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-gray-900">{children}</dd>
    </div>
  );
}

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const order = getOrderById(orderId);
  const [copyState, setCopyState] = useState("idle");

  const handleCopyReference = async () => {
    if (!order) {
      return;
    }

    setCopyState("copying");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(order.orderNumber);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = order.orderNumber;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        const didCopy = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!didCopy) {
          throw new Error("Copy command failed.");
        }
      }

      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-[#083324]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to menu
        </Link>

        {!order ? (
          <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-emerald-950">
              Order not found
            </h1>
            <p className="mt-3 text-gray-600">
              We could not find this saved demo order in local storage.
            </p>
            <Link
              to="/menu"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Browse the menu
            </Link>
          </div>
        ) : (
          <>
            <header className="mx-auto mt-8 max-w-3xl text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 motion-safe:animate-pulse">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Demo order saved
              </p>
              <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
                Order placed successfully!
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-gray-600">
                Thanks, {order.customer.fullName}. Your order has been saved
                locally for this frontend demo.
              </p>
            </header>

            <section
              className="mx-auto mt-8 max-w-xl rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 text-center sm:p-6"
              aria-labelledby="order-reference-heading"
            >
              <h2
                id="order-reference-heading"
                className="text-sm font-semibold text-emerald-800"
              >
                Order reference
              </h2>
              <p className="mt-2 select-all break-all text-xl font-extrabold tracking-wide text-emerald-950 sm:text-2xl">
                {order.orderNumber}
              </p>
              <button
                type="button"
                onClick={handleCopyReference}
                disabled={copyState === "copying"}
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-emerald-800 px-4 text-sm font-bold text-emerald-900 transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                aria-label="Copy order reference"
              >
                {copyState === "copied" ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copyState === "copying"
                  ? "Copying..."
                  : copyState === "copied"
                    ? "Copied"
                    : "Copy order reference"}
              </button>
              <p
                className={[
                  "mt-3 text-sm",
                  copyState === "error"
                    ? "text-red-700"
                    : "text-emerald-800",
                ].join(" ")}
                role="status"
                aria-live="polite"
              >
                {copyState === "error"
                  ? "Could not copy the reference. You can select it manually."
                  : copyState === "copied"
                    ? "Order reference copied."
                    : "Keep this reference for your records."}
              </p>
            </section>

            <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] lg:gap-10">
              <div className="min-w-0 space-y-6">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
                    <Phone className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    <h2 className="text-xl font-bold text-emerald-950">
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
                        <dd className="mt-1 break-words text-gray-900">
                          {order.customer.email}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
                    <MapPin className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    <h2 className="text-xl font-bold text-emerald-950">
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

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
                    <h2 className="text-xl font-bold text-emerald-950">
                      Ordered meals
                    </h2>
                    <span className="text-sm text-gray-500">
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "meal" : "meals"}
                    </span>
                  </div>
                  <ul className="mt-5 divide-y divide-gray-100">
                    {order.items.map((item) => (
                      <li
                        key={item.mealId}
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
                            Quantity:{" "}
                            <span className="font-semibold text-gray-900">
                              {item.quantity}
                            </span>
                          </p>
                        </div>
                        <p className="shrink-0 text-right text-sm font-extrabold text-gray-900">
                          {formatNaira(item.itemSubtotal)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <aside className="space-y-6 lg:sticky lg:top-24">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-xl font-bold text-emerald-950">
                    Pricing summary
                  </h2>
                  <dl className="mt-5 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-4 text-gray-600">
                      <dt>Subtotal</dt>
                      <dd>{formatNaira(order.pricing.subtotal)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-gray-600">
                      <dt>Delivery fee</dt>
                      <dd>
                        {typeof order.pricing.deliveryFee === "number"
                          ? formatNaira(order.pricing.deliveryFee)
                          : "Pending"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
                      <dt>Total</dt>
                      <dd>
                        {typeof order.pricing.total === "number"
                          ? formatNaira(order.pricing.total)
                          : "Pending"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
                  This is a portfolio demo. Your order has been saved locally
                  and has not been sent to a restaurant.
                </div>

                <Link
                  to="/menu"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  Browse Menu
                </Link>
              </aside>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}

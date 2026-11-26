import { formatNaira } from "../../utils/currency";

export default function OrderSummary({
  distinctMealCount,
  totalQuantity,
  subtotal,
  deliveryFee = null,
  showDeliveryInfo = true,
  actionLabel = "Proceed to Checkout",
  actionDisabled = true,
  actionNote = "Checkout and payment will be available in a future update.",
  onAction,
}) {
  const hasDeliveryFee = typeof deliveryFee === "number";
  const total = hasDeliveryFee ? subtotal + deliveryFee : null;
  const deliveryLabel = hasDeliveryFee ? formatNaira(deliveryFee) : "Pending";
  const totalLabel = hasDeliveryFee ? formatNaira(total) : "Pending";

  return (
    <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-emerald-950">Order summary</h2>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4 text-gray-600">
          <dt>Items</dt>
          <dd>{totalQuantity}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 text-gray-600">
          <dt>Different meals</dt>
          <dd>{distinctMealCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 text-gray-600">
          <dt>Subtotal</dt>
          <dd>{formatNaira(subtotal)}</dd>
        </div>
        {showDeliveryInfo && (
          <div className="flex items-center justify-between gap-4 text-gray-600">
            <dt>Delivery fee</dt>
            <dd>{deliveryLabel}</dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
          <dt>Total</dt>
          <dd>{totalLabel}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={onAction}
        disabled={actionDisabled}
        className={`mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-bold transition-colors ${
          actionDisabled
            ? "cursor-not-allowed bg-gray-200 text-gray-500"
            : "bg-[#083324] text-white hover:bg-[#0c4a35]"
        }`}
        aria-label={actionLabel}
        title={actionLabel}
      >
        {actionLabel}
      </button>
      <p className="mt-3 text-center text-xs leading-relaxed text-gray-500">
        {actionNote}
      </p>
    </aside>
  );
}

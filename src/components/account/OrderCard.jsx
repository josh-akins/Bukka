import { CalendarDays, ChevronRight, Package2 } from "lucide-react";
import { Link } from "react-router-dom";
import OrderStatusBadge from "./OrderStatusBadge";
import {
  formatNaira,
  formatOrderDate,
  getOrderTotalQuantity,
} from "../../utils/orderFormatting";

export default function OrderCard({ order }) {
  const totalQuantity = getOrderTotalQuantity(order);

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
            Order reference
          </p>
          <h2 className="mt-1 break-all text-lg font-extrabold text-emerald-950">
            {order.orderNumber}
          </h2>
          <p className="mt-2 inline-flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formatOrderDate(order.createdAt)}</span>
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <dl className="grid gap-4 py-5 text-sm sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-gray-500">Items</dt>
          <dd className="mt-1 inline-flex items-center gap-2 font-bold text-gray-900">
            <Package2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {order.items.length} {order.items.length === 1 ? "meal" : "meals"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-500">Total quantity</dt>
          <dd className="mt-1 font-bold text-gray-900">{totalQuantity}</dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-500">Order total</dt>
          <dd className="mt-1 font-bold text-gray-900">
            {formatNaira(order.pricing.total)}
          </dd>
        </div>
      </dl>

      <div className="flex justify-end border-t border-gray-100 pt-4">
        <Link
          to={`/account/orders/${encodeURIComponent(order.orderId)}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          View details
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

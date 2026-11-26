import { ClipboardList, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import OrderCard from "../../components/account/OrderCard";
import { getSavedOrders, ORDER_STORAGE_KEY } from "../../utils/order";
import { formatOrderStatus } from "../../utils/orderFormatting";

function sortByRecentOrder(left, right) {
  return Date.parse(right.createdAt) - Date.parse(left.createdAt);
}

function EmptyOrdersState() {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
        <ClipboardList className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-emerald-950">No orders yet</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        Your completed Bukka orders will appear here once you place your first demo order.
      </p>
      <Link
        to="/menu"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Browse menu
      </Link>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState(getSavedOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === ORDER_STORAGE_KEY || event.key === null) {
        setOrders(getSavedOrders());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const sortedOrders = useMemo(() => [...orders].sort(sortByRecentOrder), [orders]);

  const availableStatuses = useMemo(
    () =>
      Array.from(
        new Set(
          sortedOrders
            .map((order) => order.status)
            .filter((status) => typeof status === "string" && status.trim()),
        ),
      ),
    [sortedOrders],
  );

  const filteredOrders = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return sortedOrders.filter((order) => {
      const matchesSearch = normalizedQuery
        ? order.orderNumber.toLowerCase().includes(normalizedQuery)
        : true;
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, sortedOrders, statusFilter]);

  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="orders-heading"
    >
      <div className="border-b border-gray-100 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account
        </p>
        <h1 id="orders-heading" className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
          My Orders
        </h1>
        <p className="mt-3 max-w-2xl text-gray-600">
          Review your previous Bukka orders, saved details and order totals in one place.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6">
          <EmptyOrdersState />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-end">
            <div>
              <label htmlFor="order-search" className="text-sm font-semibold text-gray-800">
                Search by order reference
              </label>
              <div className="relative mt-2">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="order-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="e.g. BUK-20260101"
                  className="min-h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
            {availableStatuses.length > 0 && (
              <div>
                <label htmlFor="order-status" className="text-sm font-semibold text-gray-800">
                  Filter by status
                </label>
                <select
                  id="order-status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="mt-2 min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="all">All orders</option>
                  {availableStatuses.map((status) => (
                    <option key={status} value={status}>
                      {formatOrderStatus(status)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
            <p>
              Showing {filteredOrders.length} of {orders.length}{" "}
              {orders.length === 1 ? "order" : "orders"}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-300 px-4 font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>

          {filteredOrders.length > 0 ? (
            <div className="mt-4 space-y-4">
              {filteredOrders.map((order) => (
                <OrderCard key={order.orderId} order={order} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-gray-200 px-5 py-10 text-center">
              <h2 className="text-xl font-bold text-emerald-950">No matching orders</h2>
              <p className="mt-2 text-sm text-gray-600">
                Try a different order reference or status filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Show all orders
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

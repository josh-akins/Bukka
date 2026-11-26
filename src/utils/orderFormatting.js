export { formatNaira } from "./currency.js";

export function formatOrderDate(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatOrderStatus(status) {
  if (typeof status !== "string" || !status.trim()) {
    return "Status unavailable";
  }

  return status
    .trim()
    .split(/[_-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getOrderTotalQuantity(order) {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

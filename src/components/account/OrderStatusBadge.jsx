import { formatOrderStatus } from "../../utils/orderFormatting";

export default function OrderStatusBadge({ status }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
      {formatOrderStatus(status)}
    </span>
  );
}

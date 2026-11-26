import { formatBookingStatus } from "../../utils/bookingFormatting";

export default function BookingStatusBadge({ status }) {
  const statusClassName =
    status === "cancelled"
      ? "bg-gray-100 text-gray-600"
      : status === "confirmed"
        ? "bg-emerald-100 text-emerald-800"
        : "bg-amber-100 text-amber-800";

  return (
    <span
      className={[
        "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold",
        statusClassName,
      ].join(" ")}
    >
      {formatBookingStatus(status)}
    </span>
  );
}

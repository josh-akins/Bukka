import { CalendarDays, ChevronRight, Clock3, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import BookingCancelDialog from "./BookingCancelDialog";
import BookingStatusBadge from "./BookingStatusBadge";
import {
  formatReservationDate,
  formatReservationTime,
} from "../../utils/bookingFormatting";

export default function BookingCard({ booking, onCancel }) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const titleId = "cancel-booking-" + booking.bookingId;

  const handleConfirmCancel = () => {
    setIsCancelling(true);
    setCancelError("");

    try {
      onCancel(booking.bookingId);
      setShowCancelDialog(false);
    } catch (error) {
      setCancelError(
        error instanceof Error
          ? error.message
          : "The booking could not be cancelled. Please try again.",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
            Booking reference
          </p>
          <h2 className="mt-1 break-all text-lg font-extrabold text-emerald-950">
            {booking.bookingId}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Request submitted {new Date(booking.createdAt).toLocaleDateString("en-NG", { dateStyle: "medium" })}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <dl className="grid gap-4 py-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="font-semibold text-gray-500">Reservation date</dt>
          <dd className="mt-1 inline-flex items-center gap-2 font-bold text-gray-900">
            <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {formatReservationDate(booking.date)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-500">Reservation time</dt>
          <dd className="mt-1 inline-flex items-center gap-2 font-bold text-gray-900">
            <Clock3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {formatReservationTime(booking.time)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-gray-500">Guests</dt>
          <dd className="mt-1 inline-flex items-center gap-2 font-bold text-gray-900">
            <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {booking.guestCount}
          </dd>
        </div>
        {booking.seatingPreference && (
          <div>
            <dt className="font-semibold text-gray-500">Seating</dt>
            <dd className="mt-1 break-words font-bold text-gray-900">
              {booking.seatingPreference}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
        <Link
          to={`/account/bookings/${encodeURIComponent(booking.bookingId)}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          View details
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {booking.status === "pending" && (
          <button
            type="button"
            onClick={() => {
              setCancelError("");
              setShowCancelDialog(true);
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-red-200 px-5 text-sm font-bold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
          >
            Cancel request
          </button>
        )}
      </div>

      {showCancelDialog && (
        <BookingCancelDialog
          bookingReference={booking.bookingId}
          titleId={titleId}
          isCancelling={isCancelling}
          error={cancelError}
          onClose={() => setShowCancelDialog(false)}
          onConfirm={handleConfirmCancel}
        />
      )}
    </article>
  );
}

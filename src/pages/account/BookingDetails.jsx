import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  Mail,
  Phone,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import BookingCancelDialog from "../../components/account/BookingCancelDialog";
import BookingStatusBadge from "../../components/account/BookingStatusBadge";
import { cancelBooking, getBookingById } from "../../utils/booking";
import {
  formatBookingCreatedAt,
  formatReservationDate,
  formatReservationTime,
} from "../../utils/bookingFormatting";

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-gray-900">{children}</dd>
    </div>
  );
}

function BookingNotFound() {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:p-8"
      aria-labelledby="booking-not-found-heading"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2
        id="booking-not-found-heading"
        className="mt-5 text-2xl font-bold text-emerald-950"
      >
        Booking not found
      </h2>
      <p className="mx-auto mt-3 max-w-md text-gray-600">
        This booking request is not available in the saved bookings for this browser.
      </p>
      <Link
        to="/account/bookings"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Back to bookings
      </Link>
    </section>
  );
}

export default function BookingDetailsPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(() => getBookingById(bookingId));
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  if (!booking) {
    return <BookingNotFound />;
  }

  const titleId = "cancel-booking-details-" + booking.bookingId;

  const handleConfirmCancel = () => {
    setIsCancelling(true);
    setCancelError("");

    try {
      const cancelledBooking = cancelBooking(booking.bookingId);
      setBooking(cancelledBooking);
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
    <div className="space-y-6">
      <Link
        to="/account/bookings"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-[#083324]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to bookings
      </Link>

      <header className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
              Booking reference
            </p>
            <h1 className="mt-1 break-all text-2xl font-extrabold text-emerald-950 sm:text-3xl">
              {booking.bookingId}
            </h1>
            <p className="mt-3 text-sm text-gray-500">
              Request submitted {formatBookingCreatedAt(booking.createdAt)}
            </p>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>
      </header>

      <section
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
        aria-labelledby="reservation-details-heading"
      >
        <div className="border-b border-gray-100 pb-5">
          <h2
            id="reservation-details-heading"
            className="text-xl font-bold text-emerald-950"
          >
            Reservation details
          </h2>
        </div>
        <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
          <DetailItem label="Reservation date">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {formatReservationDate(booking.date)}
            </span>
          </DetailItem>
          <DetailItem label="Reservation time">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {formatReservationTime(booking.time)}
            </span>
          </DetailItem>
          <DetailItem label="Guest count">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {booking.guestCount}
            </span>
          </DetailItem>
          {booking.seatingPreference && (
            <DetailItem label="Seating preference">
              {booking.seatingPreference}
            </DetailItem>
          )}
        </dl>
      </section>

      <section
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
        aria-labelledby="customer-details-heading"
      >
        <div className="border-b border-gray-100 pb-5">
          <h2 id="customer-details-heading" className="text-xl font-bold text-emerald-950">
            Customer details
          </h2>
        </div>
        <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
          <DetailItem label="Customer name">{booking.customerName}</DetailItem>
          <DetailItem label="Email">
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {booking.email}
            </span>
          </DetailItem>
          <DetailItem label="Phone">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {booking.phone}
            </span>
          </DetailItem>
          {booking.occasion && (
            <DetailItem label="Occasion">{booking.occasion}</DetailItem>
          )}
          {booking.specialRequests && (
            <div className="sm:col-span-2">
              <DetailItem label="Special requests">
                {booking.specialRequests}
              </DetailItem>
            </div>
          )}
        </dl>
      </section>

      {booking.status === "pending" && (
        <div className="flex justify-end">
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
        </div>
      )}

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
    </div>
  );
}

import { AlertCircle, CalendarDays, Clock3, Mail, Phone, Users } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import BookingStatusBadge from "../components/account/BookingStatusBadge";
import Container from "../components/SectionContainer";
import { getBookingById } from "../utils/booking";
import {
  formatBookingCreatedAt,
  formatReservationDate,
  formatReservationTime,
} from "../utils/bookingFormatting";
import {
  OCCASION_OPTIONS,
  SEATING_OPTIONS,
} from "../utils/reservationValidation";

function getOptionLabel(options, value) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-gray-900">{children}</dd>
    </div>
  );
}

function ConfirmationNotFound() {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:p-8"
      aria-labelledby="reservation-not-found-heading"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1
        id="reservation-not-found-heading"
        className="mt-5 text-2xl font-bold text-emerald-950"
      >
        Reservation request not found
      </h1>
      <p className="mx-auto mt-3 max-w-md text-gray-600">
        This reservation could not be found in the saved requests for this browser. It may have been cleared or the link may be invalid.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/book-a-table"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          Book a table
        </Link>
        <Link
          to="/menu"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          Browse menu
        </Link>
        <Link
          to="/account/bookings"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-200 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          My bookings
        </Link>
      </div>
    </section>
  );
}

export default function ReservationConfirmationPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const booking = getBookingById(bookingId);
  const newsletterWarning = location.state?.newsletterWarning;

  if (!booking) {
    return (
      <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
        <Container>
          <ConfirmationNotFound />
        </Container>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <div className="mx-auto max-w-4xl">
          <section
            className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-8"
            aria-labelledby="reservation-confirmation-heading"
          >
            <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 sm:flex-row sm:items-start">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <CalendarDays className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
                  Bukka reservations
                </p>
                <h1
                  id="reservation-confirmation-heading"
                  className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
                >
                  Your reservation request has been received!
                </h1>
                <p className="mt-3 max-w-2xl leading-relaxed text-gray-600">
                  Your request has been saved locally and is pending restaurant review. Your table is not confirmed until the restaurant approves it.
                </p>
              </div>
            </div>

            {newsletterWarning && (
              <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950" role="status">
                Your reservation was saved, but your newsletter preference could not be updated. You can manage it later in Account → Settings.
              </p>
            )}

            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                  Booking reference
                </p>
                <p className="mt-1 break-all text-xl font-extrabold text-emerald-950">
                  {booking.bookingId}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Request submitted {formatBookingCreatedAt(booking.createdAt)}
                </p>
              </div>
              <BookingStatusBadge status={booking.status} />
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <section
                className="rounded-2xl border border-gray-100 p-5"
                aria-labelledby="confirmation-customer-heading"
              >
                <h2 id="confirmation-customer-heading" className="text-xl font-bold text-emerald-950">
                  Customer information
                </h2>
                <dl className="mt-5 grid gap-4 text-sm">
                  <DetailItem label="Full name">{booking.customerName}</DetailItem>
                  <DetailItem label="Email address">
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {booking.email}
                    </span>
                  </DetailItem>
                  <DetailItem label="Phone number">
                    <span className="inline-flex items-center gap-2">
                      <Phone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {booking.phone}
                    </span>
                  </DetailItem>
                </dl>
              </section>

              <section
                className="rounded-2xl border border-gray-100 p-5"
                aria-labelledby="confirmation-reservation-heading"
              >
                <h2 id="confirmation-reservation-heading" className="text-xl font-bold text-emerald-950">
                  Reservation details
                </h2>
                <dl className="mt-5 grid gap-4 text-sm">
                  <DetailItem label="Reservation date">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {formatReservationDate(booking.date)}
                    </span>
                  </DetailItem>
                  <DetailItem label="Requested time">
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {formatReservationTime(booking.time)}
                    </span>
                  </DetailItem>
                  <DetailItem label="Number of guests">
                    <span className="inline-flex items-center gap-2">
                      <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      {booking.guestCount}
                    </span>
                  </DetailItem>
                  <DetailItem label="Seating preference">
                    {getOptionLabel(SEATING_OPTIONS, booking.seatingPreference)}
                  </DetailItem>
                  {booking.occasion && booking.occasion !== "none" && (
                    <DetailItem label="Occasion">
                      {getOptionLabel(OCCASION_OPTIONS, booking.occasion)}
                    </DetailItem>
                  )}
                  {booking.specialRequests && (
                    <DetailItem label="Special requests">
                      {booking.specialRequests}
                    </DetailItem>
                  )}
                </dl>
              </section>
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="text-lg font-bold text-amber-950">Pending restaurant review</h2>
              <p className="mt-2 text-sm leading-relaxed text-amber-900">
                This is a saved reservation request, not an automatic confirmation. The restaurant will need to review availability before the request can be confirmed.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/account/bookings"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                View my bookings
              </Link>
              <Link
                to="/menu"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Browse menu
              </Link>
              <Link
                to="/book-a-table"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-200 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Book another table
              </Link>
            </div>
          </section>
        </div>
      </Container>
    </section>
  );
}

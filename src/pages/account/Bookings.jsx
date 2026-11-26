import { CalendarDays } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import BookingCard from "../../components/account/BookingCard";
import { cancelBooking, getSavedBookings, BOOKING_STORAGE_KEY } from "../../utils/booking";
import {
  formatBookingStatus,
  getReservationDateTime,
} from "../../utils/bookingFormatting";
import { getLocalDateString } from "../../utils/reservationValidation";

const TIMEFRAME_OPTIONS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "today", label: "Today" },
  { id: "past", label: "Past" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
];

function getTimeframeForDate(dateValue, today) {
  if (dateValue > today) {
    return "upcoming";
  }

  if (dateValue === today) {
    return "today";
  }

  return "past";
}

function sortBookings(left, right, timeframe) {
  const leftDate = getReservationDateTime(left)?.getTime() ?? 0;
  const rightDate = getReservationDateTime(right)?.getTime() ?? 0;

  return (leftDate - rightDate) * (timeframe === "past" ? -1 : 1);
}

function getTimeframeLabel(timeframe) {
  return TIMEFRAME_OPTIONS.find((option) => option.id === timeframe)?.label ?? "Bookings";
}

function getEmptyStateCopy(timeframe, statusFilter, hasBookings) {
  if (!hasBookings) {
    return {
      title: "No bookings yet",
      message: "Your saved table booking requests will appear here after you book a table.",
    };
  }

  if (statusFilter !== "all") {
    const statusLabel = formatBookingStatus(statusFilter).toLowerCase();

    return {
      title: `No ${statusLabel} bookings`,
      message: `There are no ${statusLabel} bookings in your ${getTimeframeLabel(timeframe).toLowerCase()} view.`,
    };
  }

  const messages = {
    upcoming: {
      title: "No upcoming bookings",
      message: "You do not have any future reservations saved yet.",
    },
    today: {
      title: "No bookings today",
      message: "You do not have a reservation scheduled for today.",
    },
    past: {
      title: "No past bookings",
      message: "Your completed or previous reservations will appear here.",
    },
  };

  return messages[timeframe];
}

function EmptyBookingsState({ timeframe, statusFilter, hasBookings }) {
  const { title, message } = getEmptyStateCopy(timeframe, statusFilter, hasBookings);

  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
        <CalendarDays className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-emerald-950">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        {message}
      </p>
      <Link
        to="/book-a-table"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-800 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Book a table
      </Link>
    </div>
  );
}

function BookingSection({ title, bookings, onCancel }) {
  return (
    <section aria-labelledby="bookings-results-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="bookings-results-heading" className="text-xl font-bold text-emerald-950">
          {title}
        </h2>
        <span className="text-sm text-gray-500">
          {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
        </span>
      </div>
      <div className="space-y-4">
        {bookings.map((booking) => (
          <BookingCard key={booking.bookingId} booking={booking} onCancel={onCancel} />
        ))}
      </div>
    </section>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState(getSavedBookings);
  const [timeframe, setTimeframe] = useState("upcoming");
  const [statusFilter, setStatusFilter] = useState("all");
  const timeframeTabRefs = useRef({});

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === BOOKING_STORAGE_KEY || event.key === null) {
        setBookings(getSavedBookings());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const { timeframeCounts, filteredBookings } = useMemo(() => {
    const today = getLocalDateString();
    const bookingsByTimeframe = {
      upcoming: [],
      today: [],
      past: [],
    };

    bookings.forEach((booking) => {
      const bookingTimeframe = getTimeframeForDate(booking.date, today);
      bookingsByTimeframe[bookingTimeframe].push(booking);
    });

    const timeframeBookings = [...bookingsByTimeframe[timeframe]].sort((left, right) =>
      sortBookings(left, right, timeframe),
    );
    const filtered =
      statusFilter === "all"
        ? timeframeBookings
        : timeframeBookings.filter((booking) => booking.status === statusFilter);

    return {
      timeframeCounts: {
        upcoming: bookingsByTimeframe.upcoming.length,
        today: bookingsByTimeframe.today.length,
        past: bookingsByTimeframe.past.length,
      },
      filteredBookings: filtered,
    };
  }, [bookings, statusFilter, timeframe]);

  const handleTimeframeKeyDown = (event, currentTimeframe) => {
    const currentIndex = TIMEFRAME_OPTIONS.findIndex(
      (option) => option.id === currentTimeframe,
    );
    let nextIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TIMEFRAME_OPTIONS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TIMEFRAME_OPTIONS.length) % TIMEFRAME_OPTIONS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TIMEFRAME_OPTIONS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTimeframe = TIMEFRAME_OPTIONS[nextIndex].id;
    setTimeframe(nextTimeframe);
    timeframeTabRefs.current[nextTimeframe]?.focus();
  };

  const handleCancel = (bookingId) => {
    const cancelledBooking = cancelBooking(bookingId);
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.bookingId === bookingId ? cancelledBooking : booking,
      ),
    );
    return cancelledBooking;
  };

  const selectedTimeframeLabel = getTimeframeLabel(timeframe);

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="bookings-heading"
    >
      <div className="border-b border-gray-100 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account
        </p>
        <h1
          id="bookings-heading"
          className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
        >
          My Bookings
        </h1>
        <p className="mt-3 max-w-2xl text-gray-600">
          Review your saved restaurant booking requests and their current status.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <div
          className="grid grid-cols-3 gap-2 rounded-2xl bg-gray-50 p-2"
          role="tablist"
          aria-label="Booking timeframe"
        >
          {TIMEFRAME_OPTIONS.map((option) => {
            const isActive = timeframe === option.id;

            return (
              <button
                key={option.id}
                ref={(element) => {
                  timeframeTabRefs.current[option.id] = element;
                }}
                id={`${option.id}-bookings-tab`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="bookings-results-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setTimeframe(option.id)}
                onKeyDown={(event) => handleTimeframeKeyDown(event, option.id)}
                className={[
                  "flex min-h-14 flex-col items-center justify-center rounded-xl px-2 text-center text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 sm:flex-row sm:gap-2",
                  isActive
                    ? "bg-white text-emerald-900 shadow-sm"
                    : "text-gray-600 hover:bg-white/70 hover:text-emerald-800",
                ].join(" ")}
              >
                <span>{option.label}</span>
                <span className={isActive ? "text-emerald-700" : "text-gray-500"}>
                  {timeframeCounts[option.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:ml-auto sm:max-w-xs">
          <label htmlFor="booking-status-filter" className="text-sm font-bold text-emerald-950">
            Filter by status
          </label>
          <select
            id="booking-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        id="bookings-results-panel"
        role="tabpanel"
        aria-labelledby={`${timeframe}-bookings-tab`}
        tabIndex={-1}
        className="mt-6"
        aria-live="polite"
      >
        {filteredBookings.length === 0 ? (
          <EmptyBookingsState
            timeframe={timeframe}
            statusFilter={statusFilter}
            hasBookings={bookings.length > 0}
          />
        ) : (
          <BookingSection
            title={`${selectedTimeframeLabel} reservations`}
            bookings={filteredBookings}
            onCancel={handleCancel}
          />
        )}
      </div>
    </section>
  );
}

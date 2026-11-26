import { getRandomCharacters } from "./random.js";

export const BOOKING_STORAGE_KEY = "bukka_bookings";

export const BOOKING_STATUSES = ["pending", "confirmed", "cancelled"];

function isIsoTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isDateValue(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isTimeValue(value) {
  return (
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  );
}

function isEmailValue(value) {
  return typeof value === "string" && /^\S+@\S+\.\S+$/.test(value);
}

function normalizeBooking(value) {
  if (
    !value ||
    typeof value !== "object" ||
    typeof value.bookingId !== "string" ||
    !value.bookingId.trim() ||
    !isIsoTimestamp(value.createdAt) ||
    !isDateValue(value.date) ||
    !isTimeValue(value.time) ||
    !Number.isInteger(value.guestCount) ||
    value.guestCount < 1 ||
    typeof value.customerName !== "string" ||
    !value.customerName.trim() ||
    !isEmailValue(
      typeof value.email === "string" ? value.email.trim() : "",
    ) ||
    typeof value.phone !== "string" ||
    !value.phone.trim() ||
    !BOOKING_STATUSES.includes(value.status)
  ) {
    return null;
  }

  return {
    bookingId: value.bookingId,
    createdAt: value.createdAt,
    date: value.date,
    time: value.time,
    guestCount: value.guestCount,
    customerName: value.customerName,
    email: value.email,
    phone: value.phone,
    seatingPreference:
      typeof value.seatingPreference === "string"
        ? value.seatingPreference
        : "",
    occasion: typeof value.occasion === "string" ? value.occasion : "",
    specialRequests:
      typeof value.specialRequests === "string" ? value.specialRequests : "",
    newsletterConsent:
      typeof value.newsletterConsent === "boolean"
        ? value.newsletterConsent
        : false,
    status: value.status,
  };
}

function readStoredBookings() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedBookings = window.localStorage.getItem(BOOKING_STORAGE_KEY);
    const parsedBookings = storedBookings ? JSON.parse(storedBookings) : [];

    if (!Array.isArray(parsedBookings)) {
      return [];
    }

    const seenIds = new Set();
    return parsedBookings.reduce((validBookings, value) => {
      const booking = normalizeBooking(value);

      if (!booking || seenIds.has(booking.bookingId)) {
        return validBookings;
      }

      seenIds.add(booking.bookingId);
      validBookings.push(booking);
      return validBookings;
    }, []);
  } catch {
    return [];
  }
}

function persistBookings(bookings) {
  if (typeof window === "undefined") {
    throw new Error("Booking storage is unavailable in this environment.");
  }

  try {
    window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookings));
  } catch (error) {
    throw new Error("The booking could not be saved. Please try again.", {
      cause: error,
    });
  }
}

export function generateBookingId(existingBookings = []) {
  const existingIds = new Set(
    existingBookings.map((booking) => booking.bookingId),
  );
  let bookingId;

  do {
    bookingId = "booking-" + String(Date.now()) + "-" + getRandomCharacters(8);
  } while (existingIds.has(bookingId));

  return bookingId;
}

export function getSavedBookings() {
  return readStoredBookings();
}

export function createBookingRequest(values = {}) {
  const existingBookings = getSavedBookings();
  const booking = {
    bookingId:
      typeof values.bookingId === "string" && values.bookingId.trim()
        ? values.bookingId.trim()
        : generateBookingId(existingBookings),
    createdAt: new Date().toISOString(),
    date: typeof values.date === "string" ? values.date.trim() : "",
    time: typeof values.time === "string" ? values.time.trim() : "",
    guestCount: Number(values.guestCount),
    customerName:
      typeof values.customerName === "string" ? values.customerName.trim() : "",
    email: typeof values.email === "string" ? values.email.trim() : "",
    phone: typeof values.phone === "string" ? values.phone.trim() : "",
    seatingPreference:
      typeof values.seatingPreference === "string"
        ? values.seatingPreference.trim()
        : "",
    occasion: typeof values.occasion === "string" ? values.occasion.trim() : "",
    specialRequests:
      typeof values.specialRequests === "string"
        ? values.specialRequests.trim()
        : "",
    newsletterConsent: Boolean(values.newsletterConsent),
    status: "pending",
  };

  const normalizedBooking = normalizeBooking(booking);

  if (!normalizedBooking) {
    throw new Error(
      "A booking requires a valid date, time, guest count and customer contact details.",
    );
  }

  return normalizedBooking;
}

export function saveBooking(booking) {
  const normalizedBooking = normalizeBooking(booking);

  if (!normalizedBooking) {
    throw new Error("The booking could not be saved because it is invalid.");
  }

  const existingBookings = getSavedBookings();

  if (
    existingBookings.some(
      (savedBooking) => savedBooking.bookingId === normalizedBooking.bookingId,
    )
  ) {
    throw new Error("This booking request has already been saved.");
  }

  const nextBookings = [...existingBookings, normalizedBooking];
  persistBookings(nextBookings);

  const savedBooking = getBookingById(normalizedBooking.bookingId);
  if (!savedBooking) {
    throw new Error("The booking could not be verified after saving.");
  }

  return savedBooking;
}

export function getBookingById(bookingId) {
  if (typeof bookingId !== "string") {
    return null;
  }

  return (
    getSavedBookings().find((booking) => booking.bookingId === bookingId) ?? null
  );
}

export function updateBookingStatus(bookingId, status) {
  if (!BOOKING_STATUSES.includes(status)) {
    throw new Error("Unsupported booking status.");
  }

  const existingBookings = getSavedBookings();
  const booking = existingBookings.find(
    (savedBooking) => savedBooking.bookingId === bookingId,
  );

  if (!booking) {
    throw new Error("The booking could not be found.");
  }

  if (booking.status === "cancelled" && status !== "cancelled") {
    throw new Error("A cancelled booking cannot be reopened.");
  }

  const updatedBooking = { ...booking, status };
  persistBookings(
    existingBookings.map((savedBooking) =>
      savedBooking.bookingId === bookingId ? updatedBooking : savedBooking,
    ),
  );

  return getBookingById(bookingId);
}

export function cancelBooking(bookingId) {
  const booking = getBookingById(bookingId);

  if (!booking) {
    throw new Error("The booking could not be found.");
  }

  if (booking.status !== "pending") {
    throw new Error("Only pending booking requests can be cancelled.");
  }

  return updateBookingStatus(bookingId, "cancelled");
}

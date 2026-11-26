export function formatBookingStatus(status) {
  if (typeof status !== "string" || !status.trim()) {
    return "Status unavailable";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatReservationDate(dateValue) {
  const date = new Date(dateValue + "T00:00:00");

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-NG", {
    dateStyle: "long",
  });
}

export function formatReservationTime(timeValue) {
  const date = new Date("1970-01-01T" + timeValue);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatBookingCreatedAt(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function getReservationDateTime(booking) {
  const date = new Date(booking.date + "T" + booking.time);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isUpcomingBooking(booking, now = new Date()) {
  const reservationDate = getReservationDateTime(booking);
  return reservationDate ? reservationDate.getTime() >= now.getTime() : false;
}

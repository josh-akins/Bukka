import { isValidNigerianPhone } from "./checkoutValidation";

export const RESERVATION_TIME_OPTIONS = [
  { value: "12:00", label: "12:00 PM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "15:00", label: "3:00 PM" },
  { value: "17:00", label: "5:00 PM" },
  { value: "18:00", label: "6:00 PM" },
  { value: "19:00", label: "7:00 PM" },
  { value: "20:00", label: "8:00 PM" },
  { value: "21:00", label: "9:00 PM" },
];

export const SEATING_OPTIONS = [
  { value: "no-preference", label: "No preference" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
];

export const OCCASION_OPTIONS = [
  { value: "none", label: "None" },
  { value: "birthday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "business-meal", label: "Business meal" },
  { value: "other", label: "Other" },
];

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidDateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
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

function getOptionValues(options) {
  return options.map((option) => option.value);
}

export function validateCustomerDetails(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Enter your phone number.";
  } else if (!isValidNigerianPhone(values.phone)) {
    errors.phone =
      "Enter a valid Nigerian mobile number, such as 08012345678.";
  }

  return errors;
}

export function validateReservationDetails(values) {
  const errors = {};
  const today = getLocalDateString();

  if (!values.date) {
    errors.date = "Select a reservation date.";
  } else if (!isValidDateValue(values.date)) {
    errors.date = "Enter a valid reservation date.";
  } else if (values.date < today) {
    errors.date = "Choose today or a future date.";
  }

  if (!getOptionValues(RESERVATION_TIME_OPTIONS).includes(values.time)) {
    errors.time = "Select a reservation time.";
  }

  const guestCount = Number(values.guestCount);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 12) {
    errors.guestCount = "Choose between 1 and 12 guests.";
  }

  if (!getOptionValues(SEATING_OPTIONS).includes(values.seatingPreference)) {
    errors.seatingPreference = "Select a seating preference.";
  }

  if (!getOptionValues(OCCASION_OPTIONS).includes(values.occasion)) {
    errors.occasion = "Select an occasion option.";
  }

  if (values.specialRequests.length > 500) {
    errors.specialRequests = "Special requests must be 500 characters or fewer.";
  }

  return errors;
}

export function validateReservationForm(values) {
  return {
    ...validateCustomerDetails(values),
    ...validateReservationDetails(values),
  };
}

import { ArrowLeft, CalendarDays, Check, Clock3, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/SectionContainer";
import useProfile from "../hooks/useProfile";
import {
  createBookingRequest,
  generateBookingId,
  getSavedBookings,
  saveBooking,
} from "../utils/booking";
import { getSavedSettings, updateSetting } from "../utils/settings";
import {
  getLocalDateString,
  OCCASION_OPTIONS,
  RESERVATION_TIME_OPTIONS,
  SEATING_OPTIONS,
  validateCustomerDetails,
  validateReservationDetails,
  validateReservationForm,
} from "../utils/reservationValidation";

const initialFormValues = {
  fullName: "",
  email: "",
  phone: "",
  date: getLocalDateString(),
  time: "",
  guestCount: "2",
  seatingPreference: "no-preference",
  occasion: "none",
  specialRequests: "",
  newsletterSubscription: false,
};

const RESERVATION_STEPS = [
  { number: 1, label: "Your Details" },
  { number: 2, label: "Your Visit" },
  { number: 3, label: "Review & Submit" },
];

function FieldError({ id, message }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-red-700" role="alert">
      {message}
    </p>
  );
}

function getInputClassName(hasError, extraClass = "") {
  return [
    "mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100",
    hasError ? "border-red-400" : "border-gray-200",
    extraClass,
  ].join(" ");
}

function getOptionLabel(options, value) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function formatReservationDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-NG", {
    dateStyle: "long",
  });
}

function formatReservationTime(value) {
  return new Date(`1970-01-01T${value}`).toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function ReviewItem({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-gray-900">{children}</dd>
    </div>
  );
}

function ReservationStepper({ currentStep, onStepClick }) {
  return (
    <nav className="mt-8" aria-label="Reservation progress">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {RESERVATION_STEPS.map((step) => {
          const isCurrent = step.number === currentStep;
          const isCompleted = step.number < currentStep;
          const className = [
            "flex min-h-16 flex-col items-center justify-center rounded-xl border px-2 py-2 text-center text-xs font-bold transition-colors sm:min-h-14 sm:flex-row sm:gap-2 sm:text-sm",
            isCurrent
              ? "border-emerald-800 bg-emerald-800 text-white shadow-sm"
              : isCompleted
                ? "border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50"
                : "border-gray-200 bg-gray-100 text-gray-500",
          ].join(" ");
          const content = (
            <>
              <span
                className={[
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs",
                  isCurrent
                    ? "bg-white text-emerald-800"
                    : isCompleted
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-200 text-gray-500",
                ].join(" ")}
                aria-hidden="true"
              >
                {isCompleted ? <Check className="h-4 w-4" /> : step.number}
              </span>
              <span>{step.label}</span>
            </>
          );

          return (
            <li key={step.number}>
              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => onStepClick(step.number)}
                  className={className}
                >
                  {content}
                </button>
              ) : (
                <div
                  className={className}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CustomerDetailsFields({ errors, getFieldProps }) {
  return (
    <fieldset className="mt-6">
      <legend className="text-lg font-bold text-emerald-950">Your information</legend>
      <p className="mt-1 text-sm text-gray-600">
        We found these details in your local profile. You can edit them for this request without changing your profile.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="fullName" className="text-sm font-semibold text-gray-800">
            Full name <span className="text-red-700">*</span>
          </label>
          <input
            {...getFieldProps("fullName")}
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Amaka Okafor"
          />
          <FieldError id="fullName-error" message={errors.fullName} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-semibold text-gray-800">
            Email address <span className="text-red-700">*</span>
          </label>
          <input
            {...getFieldProps("email")}
            type="email"
            required
            autoComplete="email"
            placeholder="e.g. amaka@example.com"
          />
          <FieldError id="email-error" message={errors.email} />
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-semibold text-gray-800">
            Phone number <span className="text-red-700">*</span>
          </label>
          <input
            {...getFieldProps("phone")}
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="e.g. 0801 234 5678"
          />
          <FieldError id="phone-error" message={errors.phone} />
        </div>
      </div>
    </fieldset>
  );
}

function VisitDetailsFields({ errors, formValues, getFieldProps, onChange }) {
  return (
    <fieldset className="mt-6">
      <legend className="text-lg font-bold text-emerald-950">Your visit</legend>
      <p className="mt-1 text-sm text-gray-600">
        These are requested preferences and are not a confirmation of availability.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="text-sm font-semibold text-gray-800">
            Reservation date <span className="text-red-700">*</span>
          </label>
          <input
            {...getFieldProps("date")}
            type="date"
            required
            min={getLocalDateString()}
          />
          <FieldError id="date-error" message={errors.date} />
        </div>
        <div>
          <label htmlFor="time" className="text-sm font-semibold text-gray-800">
            Requested time <span className="text-red-700">*</span>
          </label>
          <select {...getFieldProps("time")} required>
            <option value="">Select a time</option>
            {RESERVATION_TIME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="time-error" message={errors.time} />
        </div>
        <div>
          <label htmlFor="guestCount" className="text-sm font-semibold text-gray-800">
            Number of guests <span className="text-red-700">*</span>
          </label>
          <select {...getFieldProps("guestCount")} required>
            {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((count) => (
              <option key={count} value={count}>
                {count} {count === "1" ? "guest" : "guests"}
              </option>
            ))}
          </select>
          <FieldError id="guestCount-error" message={errors.guestCount} />
        </div>
        <div>
          <label htmlFor="seatingPreference" className="text-sm font-semibold text-gray-800">
            Seating preference
          </label>
          <select {...getFieldProps("seatingPreference")}>
            {SEATING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="seatingPreference-error" message={errors.seatingPreference} />
        </div>
        <div>
          <label htmlFor="occasion" className="text-sm font-semibold text-gray-800">
            Occasion
          </label>
          <select {...getFieldProps("occasion")}>
            {OCCASION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="occasion-error" message={errors.occasion} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="specialRequests" className="text-sm font-semibold text-gray-800">
            Special requests <span className="font-normal text-gray-500">(optional)</span>
          </label>
          <textarea
            {...getFieldProps("specialRequests")}
            rows="4"
            maxLength="500"
            placeholder="Tell us about accessibility needs, allergies or anything else we should know."
            className={getInputClassName(Boolean(errors.specialRequests), "resize-y")}
          />
          <div className="mt-1 flex justify-between gap-4 text-xs text-gray-500">
            <FieldError id="specialRequests-error" message={errors.specialRequests} />
            <span className="ml-auto">{formValues.specialRequests.length}/500</span>
          </div>
        </div>
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition-colors hover:bg-emerald-50/50">
        <input
          type="checkbox"
          name="newsletterSubscription"
          checked={formValues.newsletterSubscription}
          onChange={onChange}
          className="mt-1 h-5 w-5 shrink-0 accent-emerald-800"
        />
        <span>
          <span className="block text-sm font-semibold text-gray-800">
            Subscribe me to Bukka&apos;s newsletter for menu updates, news and special offers.
          </span>
          <span className="mt-1 block text-sm leading-relaxed text-gray-600">
            This choice is saved only after this reservation request is saved successfully.
          </span>
        </span>
      </label>
    </fieldset>
  );
}

function ReservationReview({
  formValues,
  onEditDetails,
  onEditVisit,
  onSubmit,
  isSubmitting,
  submissionError,
}) {
  const timeLabel = getOptionLabel(RESERVATION_TIME_OPTIONS, formValues.time);

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
      <section
        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
        aria-labelledby="review-heading"
      >
        <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
            <Check className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Review request
            </p>
            <h2 id="review-heading" className="mt-1 text-2xl font-bold text-emerald-950">
              Check your reservation details
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Review your details before saving this request locally. It will remain pending until restaurant staff can review it.
            </p>
          </div>
        </div>

        {submissionError && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">
            {submissionError}
          </p>
        )}

        <section className="mt-6 rounded-xl border border-gray-100 p-4" aria-labelledby="review-customer-heading">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 id="review-customer-heading" className="text-lg font-bold text-emerald-950">
              Customer information
            </h3>
            <button
              type="button"
              onClick={onEditDetails}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Edit customer details
            </button>
          </div>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <ReviewItem label="Full name">{formValues.fullName}</ReviewItem>
            <ReviewItem label="Email address">{formValues.email}</ReviewItem>
            <ReviewItem label="Phone number">{formValues.phone}</ReviewItem>
          </dl>
        </section>

        <section className="mt-4 rounded-xl border border-gray-100 p-4" aria-labelledby="review-visit-heading">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 id="review-visit-heading" className="text-lg font-bold text-emerald-950">
              Reservation details
            </h3>
            <button
              type="button"
              onClick={onEditVisit}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Edit visit details
            </button>
          </div>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <ReviewItem label="Requested date">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {formatReservationDate(formValues.date)}
              </span>
            </ReviewItem>
            <ReviewItem label="Requested time">
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {timeLabel}
              </span>
            </ReviewItem>
            <ReviewItem label="Guests">
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {formValues.guestCount}
              </span>
            </ReviewItem>
            <ReviewItem label="Seating preference">
              {getOptionLabel(SEATING_OPTIONS, formValues.seatingPreference)}
            </ReviewItem>
            {formValues.occasion !== "none" && (
              <ReviewItem label="Occasion">
                {getOptionLabel(OCCASION_OPTIONS, formValues.occasion)}
              </ReviewItem>
            )}
            {formValues.specialRequests && (
              <div className="sm:col-span-2">
                <ReviewItem label="Special requests">{formValues.specialRequests}</ReviewItem>
              </div>
            )}
          </dl>
        </section>

        <section className="mt-4 rounded-xl border border-gray-100 p-4" aria-labelledby="review-newsletter-heading">
          <h3 id="review-newsletter-heading" className="text-lg font-bold text-emerald-950">
            Newsletter
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            {formValues.newsletterSubscription
              ? "You opted into Bukka newsletter updates."
              : "You did not opt into Bukka newsletter updates."}
          </p>
        </section>

        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#083324] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? "Saving request..." : "Submit reservation request"}
          </button>
        </div>
      </section>

      <aside className="h-fit rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-amber-950">Request only</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-900">
          Your selected date and time are preferences for the restaurant to review. Availability will be checked and confirmed in a later version.
        </p>
      </aside>
    </div>
  );
}

function ReservationSuccess({ booking, newsletterError, onStartOver }) {
  return (
    <section
      className="mt-8 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-8"
      aria-labelledby="reservation-success-heading"
    >
      <div className="flex items-start gap-4 border-b border-gray-100 pb-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
          <Check className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Request saved
          </p>
          <h2 id="reservation-success-heading" className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            Your table request is pending
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Your request was saved in this browser. It has not been confirmed by restaurant staff yet.
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
        <ReviewItem label="Booking reference">{booking.bookingId}</ReviewItem>
        <ReviewItem label="Status">Pending</ReviewItem>
        <ReviewItem label="Customer name">{booking.customerName}</ReviewItem>
        <ReviewItem label="Requested date">{formatReservationDate(booking.date)}</ReviewItem>
        <ReviewItem label="Requested time">{formatReservationTime(booking.time)}</ReviewItem>
        <ReviewItem label="Guests">{booking.guestCount}</ReviewItem>
      </dl>

      {newsletterError && (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950" role="status">
          Your reservation request was saved, but your newsletter preference could not be updated. You can manage it later in Account → Settings.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          Make another request
        </button>
        <Link
          to="/account/bookings"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          View my bookings
        </Link>
      </div>
    </section>
  );
}

export default function BookTablePage() {
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState(() => {
    const savedSettings = getSavedSettings();

    return {
      ...initialFormValues,
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      newsletterSubscription: savedSettings.newsletterSubscription,
    };
  });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [savedBooking, setSavedBooking] = useState(null);
  const [newsletterError, setNewsletterError] = useState("");
  const submissionRef = useRef(false);
  const firstErrorRef = useRef(null);

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: nextValue,
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));
    setSubmissionError("");
  };

  const getFieldProps = (name) => ({
    id: name,
    name,
    value: formValues[name],
    onChange: handleChange,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: getInputClassName(Boolean(errors[name])),
  });

  const focusFirstError = (nextErrors, waitForStepChange = false) => {
    const firstErrorField = Object.keys(formValues).find((field) => nextErrors[field]);
    const focusErrorField = () => {
      firstErrorRef.current = document.getElementById(firstErrorField);
      firstErrorRef.current?.focus();
    };

    if (waitForStepChange) {
      window.setTimeout(focusErrorField, 0);
    } else {
      focusErrorField();
    }
  };

  const handleDetailsContinue = (event) => {
    event.preventDefault();
    const nextErrors = validateCustomerDetails(formValues);

    setErrors((currentErrors) => ({
      ...currentErrors,
      fullName: nextErrors.fullName || "",
      email: nextErrors.email || "",
      phone: nextErrors.phone || "",
    }));

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0 });
  };

  const handleVisitContinue = (event) => {
    event.preventDefault();
    const nextErrors = validateReservationDetails(formValues);

    setErrors((currentErrors) => ({
      ...currentErrors,
      date: nextErrors.date || "",
      time: nextErrors.time || "",
      guestCount: nextErrors.guestCount || "",
      seatingPreference: nextErrors.seatingPreference || "",
      occasion: nextErrors.occasion || "",
      specialRequests: nextErrors.specialRequests || "",
    }));

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    setStep(3);
    window.scrollTo({ top: 0 });
  };

  const handleStepClick = (targetStep) => {
    if (targetStep >= step || isSubmitting) {
      return;
    }

    setSubmissionError("");
    setStep(targetStep);
    window.scrollTo({ top: 0 });
  };

  const handleReservationSubmit = () => {
    if (submissionRef.current || isSubmitting) {
      return;
    }

    const nextErrors = validateReservationForm(formValues);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const customerErrors = validateCustomerDetails(formValues);
      const nextStep = Object.keys(customerErrors).length > 0 ? 1 : 2;
      setStep(nextStep);
      focusFirstError(nextErrors, true);
      return;
    }

    submissionRef.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    setNewsletterError("");

    try {
      const existingBookings = getSavedBookings();
      const bookingId = generateBookingId(existingBookings);
      const bookingRequest = createBookingRequest({
        bookingId,
        customerName: formValues.fullName,
        email: formValues.email,
        phone: formValues.phone,
        date: formValues.date,
        time: formValues.time,
        guestCount: formValues.guestCount,
        seatingPreference: formValues.seatingPreference,
        occasion: formValues.occasion,
        specialRequests: formValues.specialRequests,
        newsletterConsent: formValues.newsletterSubscription,
      });

      if (bookingRequest.status !== "pending") {
        throw new Error("The reservation request could not be prepared.");
      }

      const persistedBooking = saveBooking(bookingRequest);
      if (!persistedBooking || persistedBooking.bookingId !== bookingId) {
        throw new Error("The reservation request could not be verified after saving.");
      }

      setSavedBooking(persistedBooking);

      let newsletterWarning = "";
      try {
        updateSetting(
          "newsletterSubscription",
          Boolean(formValues.newsletterSubscription),
        );
      } catch {
        newsletterWarning = "The newsletter preference could not be updated.";
        setNewsletterError(newsletterWarning);
      }

      setStep(3);
      navigate(
        `/reservation-confirmation/${encodeURIComponent(persistedBooking.bookingId)}`,
        {
          state: newsletterWarning ? { newsletterWarning } : undefined,
        },
      );
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "The reservation request could not be saved. Please try again.",
      );
    } finally {
      submissionRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleStartOver = () => {
    setSavedBooking(null);
    setNewsletterError("");
    setSubmissionError("");
    setErrors({});
    setStep(1);
  };

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Bukka reservations
          </p>
          <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
            Book a table
          </h1>
          <p className="mt-3 text-gray-600">
            Tell us when you would like to dine and we will prepare your request for review.
          </p>
        </div>

        <ReservationStepper currentStep={step} onStepClick={handleStepClick} />

        {step === 1 || step === 2 ? (
          <form
            onSubmit={step === 1 ? handleDetailsContinue : handleVisitContinue}
            noValidate
            className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
          >
            <div className="border-b border-gray-100 pb-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
                Step {step} of 3
              </p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-950">
                {step === 1 ? "Your details" : "Your visit"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {step === 1
                  ? "Add the contact details we can use for this reservation request."
                  : "Choose your preferred date, time and table details. Availability is not guaranteed until confirmed."}
              </p>
            </div>

            {step === 1 ? (
              <CustomerDetailsFields
                errors={errors}
                getFieldProps={getFieldProps}
              />
            ) : (
              <VisitDetailsFields
                errors={errors}
                formValues={formValues}
                getFieldProps={getFieldProps}
                onChange={handleChange}
              />
            )}

            <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              {step === 2 ? (
                <button
                  type="button"
                  onClick={() => handleStepClick(1)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to details
                </button>
              ) : (
                <p className="text-xs leading-relaxed text-gray-500">
                  Your entered information will remain available as you move through the steps.
                </p>
              )}
              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#083324] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                {step === 1 ? "Continue to your visit" : "Continue to review"}
              </button>
            </div>
          </form>
        ) : savedBooking ? (
          <ReservationSuccess
            booking={savedBooking}
            newsletterError={newsletterError}
            onStartOver={handleStartOver}
          />
        ) : (
          <ReservationReview
            formValues={formValues}
            onEditDetails={() => {
              setSubmissionError("");
              setStep(1);
              window.scrollTo({ top: 0 });
            }}
            onEditVisit={() => {
              setSubmissionError("");
              setStep(2);
              window.scrollTo({ top: 0 });
            }}
            onSubmit={handleReservationSubmit}
            isSubmitting={isSubmitting}
            submissionError={submissionError}
          />
        )}
      </Container>
    </section>
  );
}

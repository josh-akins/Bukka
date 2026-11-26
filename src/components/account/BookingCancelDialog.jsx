import { useRef } from "react";
import useDialogFocus from "../../hooks/useDialogFocus";

export default function BookingCancelDialog({
  bookingReference,
  titleId,
  isCancelling,
  error,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  const keepButtonRef = useRef(null);

  useDialogFocus({
    dialogRef,
    initialFocusRef: keepButtonRef,
    onEscape: onClose,
    escapeDisabled: isCancelling,
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-emerald-950/45 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex="-1"
        className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Confirm cancellation
        </p>
        <h2 id={titleId} className="mt-2 text-2xl font-bold text-emerald-950">
          Cancel this booking request?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Booking reference <span className="font-bold text-gray-900">{bookingReference}</span> will be marked as cancelled. This request cannot be reopened.
        </p>
        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={keepButtonRef}
            type="button"
            onClick={onClose}
            disabled={isCancelling}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Keep booking
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCancelling}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-red-700 px-5 text-sm font-bold text-white transition-colors hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {isCancelling ? "Cancelling..." : "Cancel request"}
          </button>
        </div>
      </div>
    </div>
  );
}

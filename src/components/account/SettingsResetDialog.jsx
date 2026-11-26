import { useRef } from "react";
import useDialogFocus from "../../hooks/useDialogFocus";

export default function SettingsResetDialog({
  titleId,
  isResetting,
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
    escapeDisabled: isResetting,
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
          Reset settings
        </p>
        <h2 id={titleId} className="mt-2 text-2xl font-bold text-emerald-950">
          Reset preferences to defaults?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          This only resets your notification and communication preferences. Your profile, cart, orders, wishlist, bookings and saved addresses will not be changed.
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
            disabled={isResetting}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Keep preferences
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isResetting}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {isResetting ? "Resetting..." : "Reset to defaults"}
          </button>
        </div>
      </div>
    </div>
  );
}

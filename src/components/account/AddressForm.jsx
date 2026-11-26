import { X } from "lucide-react";
import { useRef, useState } from "react";
import { NIGERIAN_STATES } from "../../utils/checkoutValidation";
import { validateAddress } from "../../utils/address";
import useDialogFocus from "../../hooks/useDialogFocus";

const emptyAddress = {
  label: "",
  recipientName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  landmark: "",
  deliveryInstructions: "",
  isDefault: true,
};

function getInitialValues(address) {
  return address ? { ...emptyAddress, ...address } : { ...emptyAddress };
}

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

function inputClassName(hasError, extraClass = "") {
  return [
    "mt-2 min-h-11 w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100",
    hasError ? "border-red-400" : "border-gray-200",
    extraClass,
  ].join(" ");
}

export default function AddressForm({ address, onCancel, onSave }) {
  const [formValues, setFormValues] = useState(() => getInitialValues(address));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(address);
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);

  useDialogFocus({
    dialogRef,
    initialFocusRef: firstFieldRef,
    onEscape: onCancel,
    escapeDisabled: isSaving,
  });

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setFormError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateAddress(formValues);
    setErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      onSave(formValues);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "The address could not be saved. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const getFieldProps = (name) => ({
    id: name,
    name,
    value: formValues[name],
    onChange: handleChange,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? name + "-error" : undefined,
    className: inputClassName(Boolean(errors[name])),
  });

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-emerald-950/45 p-4 sm:items-center">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-form-heading"
        tabIndex="-1"
        className="my-4 w-full max-w-3xl rounded-2xl border border-gray-100 bg-white shadow-2xl sm:my-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Addresses
            </p>
            <h2 id="address-form-heading" className="mt-2 text-2xl font-bold text-emerald-950">
              {isEditing ? "Edit address" : "Add a new address"}
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Save delivery details for a faster checkout experience.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close address form"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
          {formError && (
            <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">
              {formError}
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="label" className="text-sm font-semibold text-gray-800">
                Address label <span className="text-red-700">*</span>
              </label>
              <input ref={firstFieldRef} {...getFieldProps("label")} type="text" placeholder="e.g. Home" autoComplete="address-level3" />
              <FieldError id="label-error" message={errors.label} />
            </div>

            <div>
              <label htmlFor="recipientName" className="text-sm font-semibold text-gray-800">
                Recipient name <span className="text-red-700">*</span>
              </label>
              <input {...getFieldProps("recipientName")} type="text" placeholder="e.g. Amaka Okafor" autoComplete="name" />
              <FieldError id="recipientName-error" message={errors.recipientName} />
            </div>

            <div>
              <label htmlFor="phone" className="text-sm font-semibold text-gray-800">
                Phone number <span className="text-red-700">*</span>
              </label>
              <input {...getFieldProps("phone")} type="tel" inputMode="tel" placeholder="e.g. 0801 234 5678" autoComplete="tel" />
              <FieldError id="phone-error" message={errors.phone} />
            </div>

            <div>
              <label htmlFor="state" className="text-sm font-semibold text-gray-800">
                State <span className="text-red-700">*</span>
              </label>
              <select {...getFieldProps("state")} autoComplete="address-level1">
                <option value="">Select your state</option>
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <FieldError id="state-error" message={errors.state} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="addressLine1" className="text-sm font-semibold text-gray-800">
                Street address <span className="text-red-700">*</span>
              </label>
              <input {...getFieldProps("addressLine1")} type="text" placeholder="House number, street name and neighbourhood" autoComplete="street-address" />
              <FieldError id="addressLine1-error" message={errors.addressLine1} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="addressLine2" className="text-sm font-semibold text-gray-800">
                Additional address information <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input {...getFieldProps("addressLine2")} type="text" placeholder="Apartment, floor or building details" autoComplete="address-line2" />
            </div>

            <div>
              <label htmlFor="city" className="text-sm font-semibold text-gray-800">
                City or area <span className="text-red-700">*</span>
              </label>
              <input {...getFieldProps("city")} type="text" placeholder="e.g. Yaba" autoComplete="address-level2" />
              <FieldError id="city-error" message={errors.city} />
            </div>

            <div>
              <label htmlFor="landmark" className="text-sm font-semibold text-gray-800">
                Landmark <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input {...getFieldProps("landmark")} type="text" placeholder="e.g. Near the main gate" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="deliveryInstructions" className="text-sm font-semibold text-gray-800">
                Delivery instructions <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <textarea {...getFieldProps("deliveryInstructions")} rows="3" placeholder="e.g. Call when you arrive" className={inputClassName(false, "resize-y")} />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 text-sm text-gray-700 transition-colors hover:bg-gray-50">
            <input
              type="checkbox"
              name="isDefault"
              checked={formValues.isDefault}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-emerald-800"
            />
            <span>
              <span className="block font-semibold text-gray-900">Set as default address</span>
              <span className="mt-1 block text-xs leading-relaxed text-gray-500">
                Use this address automatically when choosing a saved address at checkout.
              </span>
            </span>
          </label>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
            >
              {isSaving ? "Saving..." : isEditing ? "Save changes" : "Save address"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

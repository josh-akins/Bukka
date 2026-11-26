import { ArrowLeft, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import OrderSummary from "../components/cart/OrderSummary";
import Container from "../components/SectionContainer";
import useCart from "../hooks/useCart";
import {
  ADDRESS_STORAGE_KEY,
  getAddressById,
  getDefaultAddress,
  getSavedAddresses,
} from "../utils/address";
import {
  NIGERIAN_STATES,
  validateCheckoutForm,
} from "../utils/checkoutValidation";
import {
  createOrderSnapshot,
  getOrderById,
  saveOrder,
} from "../utils/order";
import { formatNaira } from "../utils/currency";

const initialFormValues = {
  fullName: "",
  phone: "",
  email: "",
  state: "",
  city: "",
  streetAddress: "",
  deliveryInstructions: "",
};

const formFields = Object.keys(initialFormValues);

function getCheckoutValuesFromAddress(address) {
  if (!address) {
    return { ...initialFormValues };
  }

  const streetAddress = [address.addressLine1, address.addressLine2]
    .filter(Boolean)
    .join(", ");
  const deliveryInstructions = [
    address.landmark ? "Landmark: " + address.landmark : "",
    address.deliveryInstructions,
  ]
    .filter(Boolean)
    .join(" — ");

  return {
    ...initialFormValues,
    fullName: address.recipientName,
    phone: address.phone,
    state: address.state,
    city: address.city,
    streetAddress,
    deliveryInstructions,
  };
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

function getInputClassName(hasError, extraClass = "") {
  return [
    "mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100",
    hasError ? "border-red-400" : "border-gray-200",
    extraClass,
  ].join(" ");
}

const FALLBACK_IMAGE = "/images/smokeyJollofWithTurkey.png";

function OrderReview({
  formValues,
  items,
  totalQuantity,
  subtotal,
  distinctMealCount,
  getItemSubtotal,
  onEditDetails,
  onPlaceDemoOrder,
  isSubmitting,
  orderError,
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] lg:gap-10">
      <div className="min-w-0 space-y-6">
        {orderError && (
          <div
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
            role="alert"
          >
            {orderError}
          </div>
        )}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Step 2
              </p>
              <h2 className="mt-1 text-xl font-bold text-emerald-950">
                Customer information
              </h2>
            </div>
            <button
              type="button"
              onClick={onEditDetails}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit details
            </button>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-gray-500">Full name</dt>
              <dd className="mt-1 break-words text-gray-900">{formValues.fullName}</dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-500">Phone number</dt>
              <dd className="mt-1 break-words text-gray-900">{formValues.phone}</dd>
            </div>
            {formValues.email.trim() && (
              <div className="sm:col-span-2">
                <dt className="font-semibold text-gray-500">Email address</dt>
                <dd className="mt-1 break-words text-gray-900">{formValues.email}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                Delivery address
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Confirm where your meal should be delivered.
              </p>
            </div>
            <button
              type="button"
              onClick={onEditDetails}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit details
            </button>
          </div>

          <address className="mt-5 space-y-1 text-sm not-italic text-gray-900">
            <p>{formValues.streetAddress}</p>
            <p>
              {formValues.city}, {formValues.state}
            </p>
            {formValues.deliveryInstructions.trim() && (
              <p className="pt-3 text-gray-600">
                <span className="font-semibold text-gray-800">Instructions:</span>{" "}
                {formValues.deliveryInstructions}
              </p>
            )}
          </address>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="border-b border-gray-100 pb-5">
            <h2 className="text-xl font-bold text-emerald-950">Your meals</h2>
            <p className="mt-1 text-sm text-gray-500">
              Check your meals and quantities before placing the order.
            </p>
          </div>

          <ul className="mt-5 divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item.mealId}
                className="flex min-w-0 gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50/60 p-2">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-sm font-bold text-emerald-950">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {formatNaira(item.unitPrice)} each
                  </p>
                  <p className="mt-2 text-sm text-gray-600">
                    Quantity: <span className="font-semibold text-gray-900">{item.quantity}</span>
                  </p>
                </div>

                <p className="shrink-0 text-right text-sm font-extrabold text-gray-900">
                  {formatNaira(getItemSubtotal(item))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="lg:sticky lg:top-24">
        <OrderSummary
          distinctMealCount={distinctMealCount}
          totalQuantity={totalQuantity}
          subtotal={subtotal}
          actionLabel={isSubmitting ? "Saving demo order..." : "Place Demo Order"}
          actionDisabled={isSubmitting}
          actionNote="This saves a local demo order. No real restaurant order or payment is processed."
          onAction={onPlaceDemoOrder}
        />
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    items,
    totalQuantity,
    subtotal,
    distinctMealCount,
    getItemSubtotal,
    clearCart,
  } = useCart();
  const [savedAddresses, setSavedAddresses] = useState(getSavedAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(
    () => getDefaultAddress()?.addressId ?? "",
  );
  const [formValues, setFormValues] = useState(() =>
    getCheckoutValuesFromAddress(getDefaultAddress()),
  );
  const [errors, setErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [step, setStep] = useState("details");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submissionRef = useRef(false);

  useEffect(() => {
    const handleAddressStorageChange = (event) => {
      if (event.key === ADDRESS_STORAGE_KEY || event.key === null) {
        const nextAddresses = getSavedAddresses();
        setSavedAddresses(nextAddresses);
        setSelectedAddressId((currentAddressId) =>
          nextAddresses.some((address) => address.addressId === currentAddressId)
            ? currentAddressId
            : "",
        );
      }
    };

    window.addEventListener("storage", handleAddressStorageChange);
    return () => window.removeEventListener("storage", handleAddressStorageChange);
  }, []);

  if (items.length === 0) {
    if (isRedirecting) {
      return (
        <section className="bg-gray-50 py-16">
          <Container>
            <p className="text-center text-sm font-semibold text-emerald-800">
              Opening your order confirmation...
            </p>
          </Container>
        </section>
      );
    }

    return <Navigate to="/cart" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValues = {
      ...formValues,
      [name]: value,
    };

    setFormValues(nextValues);
    if (
      [
        "fullName",
        "phone",
        "state",
        "city",
        "streetAddress",
        "deliveryInstructions",
      ].includes(name)
    ) {
      setSelectedAddressId("");
    }
    if (touchedFields[name]) {
      const nextErrors = validateCheckoutForm(nextValues);
      setErrors((currentErrors) => ({
        ...currentErrors,
        [name]: nextErrors[name] || "",
      }));
    }
  };

  const handleSavedAddressChange = (event) => {
    const addressId = event.target.value;
    setSelectedAddressId(addressId);
    setOrderError("");

    if (!addressId) {
      return;
    }

    const address = getAddressById(addressId);
    if (!address) {
      setSelectedAddressId("");
      return;
    }

    setFormValues((currentValues) => ({
      ...currentValues,
      ...getCheckoutValuesFromAddress(address),
    }));
    setErrors({});
    setTouchedFields({});
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    const nextErrors = validateCheckoutForm(formValues);

    setTouchedFields((currentTouched) => ({
      ...currentTouched,
      [name]: true,
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: nextErrors[name] || "",
    }));
  };

  const markAllFieldsTouched = () => {
    setTouchedFields(
      formFields.reduce((fields, field) => {
        fields[field] = true;
        return fields;
      }, {}),
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateCheckoutForm(formValues);

    setErrors(nextErrors);
    markAllFieldsTouched();

    const firstErrorField = formFields.find((field) => nextErrors[field]);
    if (firstErrorField) {
      document.getElementById(firstErrorField)?.focus();
      return;
    }

    setStep("review");
  };

  const handleEditDetails = () => {
    setOrderError("");
    setStep("details");
  };

  const handlePlaceDemoOrder = () => {
    if (submissionRef.current || isSubmitting) {
      return;
    }

    if (items.length === 0) {
      setOrderError("Your cart is empty. Add a meal before placing an order.");
      navigate("/cart", { replace: true });
      return;
    }

    const nextErrors = validateCheckoutForm(formValues);
    const firstErrorField = formFields.find((field) => nextErrors[field]);

    if (firstErrorField) {
      setErrors(nextErrors);
      markAllFieldsTouched();
      setStep("details");
      document.getElementById(firstErrorField)?.focus();
      return;
    }

    submissionRef.current = true;
    setIsSubmitting(true);
    setOrderError("");

    try {
      const order = createOrderSnapshot({
        checkoutDetails: formValues,
        cartItems: items,
      });
      const savedOrder = saveOrder(order);
      const persistedOrder = getOrderById(savedOrder.orderId);

      if (!persistedOrder) {
        throw new Error(
          "The demo order was saved but could not be retrieved. Your cart was kept.",
        );
      }

      setIsRedirecting(true);
      clearCart();
      navigate(
        "/order-confirmation/" + encodeURIComponent(persistedOrder.orderId),
      );
    } catch (error) {
      submissionRef.current = false;
      setIsSubmitting(false);
      setOrderError(
        error instanceof Error
          ? error.message
          : "The demo order could not be saved. Please try again.",
      );
    }
  };

  const getFieldProps = (name) => ({
    id: name,
    name,
    value: formValues[name],
    onChange: handleChange,
    onBlur: handleBlur,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? name + "-error" : undefined,
    className: getInputClassName(Boolean(errors[name])),
  });

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-[#083324]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to cart
        </Link>

        <div className="mt-7 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Checkout
          </p>
          <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
            {step === "details"
              ? "Where should we deliver your meal?"
              : "Review your order"}
          </h1>
          <p className="mt-3 max-w-xl text-gray-600">
            {step === "details"
              ? "Add your contact and delivery details so we can prepare the next step of your order."
              : "Confirm your meals, contact details, delivery address, and pricing before the next step."}
          </p>
        </div>

        {step === "details" ? (
          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] lg:gap-10">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="border-b border-gray-100 pb-5">
              <h2 className="text-xl font-bold text-emerald-950">
                Customer information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Fields marked required must be completed.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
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

              <div>
                <label htmlFor="email" className="text-sm font-semibold text-gray-800">
                  Email address{" "}
                  <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <input
                  {...getFieldProps("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="e.g. amaka@example.com"
                />
                <FieldError id="email-error" message={errors.email} />
              </div>
            </div>

            <div className="mt-8 border-b border-gray-100 pb-5">
              <h2 className="text-xl font-bold text-emerald-950">
                Delivery information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Tell us where your order should go.
              </p>
            </div>

            {savedAddresses.length > 0 && (
              <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                <label htmlFor="savedAddress" className="text-sm font-semibold text-gray-800">
                  Use a saved address
                </label>
                <select
                  id="savedAddress"
                  value={selectedAddressId}
                  onChange={handleSavedAddressChange}
                  className="mt-2 min-h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-base text-gray-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Enter a different address</option>
                  {savedAddresses.map((address) => (
                    <option key={address.addressId} value={address.addressId}>
                      {address.label} — {address.city}, {address.state}
                      {address.isDefault ? " (Default)" : ""}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  Selecting an address fills the form below. You can still edit the details for this order.
                </p>
              </div>
            )}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="state" className="text-sm font-semibold text-gray-800">
                  State <span className="text-red-700">*</span>
                </label>
                <select
                  {...getFieldProps("state")}
                  required
                  autoComplete="address-level1"
                >
                  <option value="">Select your state</option>
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                <FieldError id="state-error" message={errors.state} />
              </div>

              <div>
                <label htmlFor="city" className="text-sm font-semibold text-gray-800">
                  City or area <span className="text-red-700">*</span>
                </label>
                <input
                  {...getFieldProps("city")}
                  type="text"
                  required
                  autoComplete="address-level2"
                  placeholder="e.g. Yaba"
                />
                <FieldError id="city-error" message={errors.city} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="streetAddress" className="text-sm font-semibold text-gray-800">
                  Street address <span className="text-red-700">*</span>
                </label>
                <textarea
                  {...getFieldProps("streetAddress")}
                  rows="3"
                  required
                  autoComplete="street-address"
                  placeholder="House number, street name and neighbourhood"
                  className={getInputClassName(
                    Boolean(errors.streetAddress),
                    "resize-y",
                  )}
                />
                <FieldError id="streetAddress-error" message={errors.streetAddress} />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="deliveryInstructions"
                  className="text-sm font-semibold text-gray-800"
                >
                  Landmark or delivery instructions{" "}
                  <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <textarea
                  {...getFieldProps("deliveryInstructions")}
                  rows="3"
                  placeholder="e.g. Call when you arrive at the gate"
                  className={getInputClassName(
                    Boolean(errors.deliveryInstructions),
                    "resize-y",
                  )}
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Review order
            </button>
          </form>

          <div className="lg:sticky lg:top-24">
            <OrderSummary
              distinctMealCount={distinctMealCount}
              totalQuantity={totalQuantity}
              subtotal={subtotal}
            />
          </div>
        </div>
        ) : (
          <div className="mt-8">
            <OrderReview
              formValues={formValues}
              items={items}
              totalQuantity={totalQuantity}
              subtotal={subtotal}
              distinctMealCount={distinctMealCount}
              getItemSubtotal={getItemSubtotal}
              onEditDetails={handleEditDetails}
              onPlaceDemoOrder={handlePlaceDemoOrder}
              isSubmitting={isSubmitting}
              orderError={orderError}
            />
          </div>
        )}
      </Container>
    </section>
  );
}

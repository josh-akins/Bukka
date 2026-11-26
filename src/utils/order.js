import { getAvailableMeal, MAX_CART_QUANTITY } from "./cart";
import { getRandomCharacters } from "./random.js";

export const ORDER_STORAGE_KEY = "bukka_orders";

function isStoredOrder(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.orderId === "string" &&
    value.orderId.trim() &&
    typeof value.orderNumber === "string" &&
    value.orderNumber.trim() &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    value.customer &&
    typeof value.customer === "object" &&
    typeof value.customer.fullName === "string" &&
    value.customer.fullName.trim() &&
    typeof value.customer.phone === "string" &&
    value.customer.phone.trim() &&
    value.delivery &&
    typeof value.delivery === "object" &&
    typeof value.delivery.state === "string" &&
    value.delivery.state.trim() &&
    typeof value.delivery.city === "string" &&
    value.delivery.city.trim() &&
    typeof value.delivery.streetAddress === "string" &&
    value.delivery.streetAddress.trim() &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(
      (item) =>
        item &&
        typeof item.mealId === "string" &&
        typeof item.name === "string" &&
        typeof item.image === "string" &&
        Number.isFinite(item.unitPrice) &&
        item.unitPrice >= 0 &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= MAX_CART_QUANTITY &&
        Number.isFinite(item.itemSubtotal) &&
        item.itemSubtotal >= 0 &&
        item.itemSubtotal === item.unitPrice * item.quantity,
    ) &&
    value.pricing &&
    typeof value.pricing === "object" &&
    Number.isFinite(value.pricing.subtotal) &&
    value.pricing.subtotal >= 0 &&
    (value.pricing.deliveryFee === null ||
      (Number.isFinite(value.pricing.deliveryFee) &&
        value.pricing.deliveryFee >= 0)) &&
    (value.pricing.total === null ||
      (Number.isFinite(value.pricing.total) &&
        value.pricing.total >= 0 &&
        value.pricing.total ===
          value.pricing.subtotal + value.pricing.deliveryFee)) &&
    value.pricing.subtotal ===
      value.items.reduce((total, item) => total + item.itemSubtotal, 0) &&
    (value.pricing.deliveryFee !== null || value.pricing.total === null)
  );
}

function formatReferenceDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return String(year) + month + day;
}

export function generateOrderId(existingOrders = []) {
  const existingIds = new Set(existingOrders.map((order) => order.orderId));
  let orderId;

  do {
    if (globalThis.crypto?.randomUUID) {
      orderId = globalThis.crypto.randomUUID();
    } else {
      orderId =
        "order-" + String(Date.now()) + "-" + getRandomCharacters(12);
    }
  } while (existingIds.has(orderId));

  return orderId;
}

export function generateOrderNumber(existingOrders = [], createdAt = new Date()) {
  const existingNumbers = new Set(
    existingOrders.map((order) => order.orderNumber),
  );
  const datePart = formatReferenceDate(createdAt);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    const orderNumber = "BUK-" + datePart + "-" + getRandomCharacters(6);

    if (!existingNumbers.has(orderNumber)) {
      return orderNumber;
    }
  }

  throw new Error("Unable to generate a unique order reference.");
}

export function getSavedOrders() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedOrders = window.localStorage.getItem(ORDER_STORAGE_KEY);
    const parsedOrders = storedOrders ? JSON.parse(storedOrders) : [];

    if (!Array.isArray(parsedOrders)) {
      return [];
    }

    const seenOrderIds = new Set();
    return parsedOrders.reduce((orders, candidate) => {
      if (!isStoredOrder(candidate) || seenOrderIds.has(candidate.orderId)) {
        return orders;
      }

      seenOrderIds.add(candidate.orderId);
      orders.push(candidate);
      return orders;
    }, []);
  } catch {
    return [];
  }
}

export function saveOrder(order) {
  if (!isStoredOrder(order)) {
    throw new Error("The demo order could not be saved because it is invalid.");
  }

  if (typeof window === "undefined") {
    throw new Error("Order storage is unavailable in this environment.");
  }

  try {
    const existingOrders = getSavedOrders();
    if (existingOrders.some((savedOrder) => savedOrder.orderId === order.orderId)) {
      throw new Error("This demo order has already been saved.");
    }

    const nextOrders = [...existingOrders, order];
    window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(nextOrders));

    const savedOrders = JSON.parse(
      window.localStorage.getItem(ORDER_STORAGE_KEY) || "[]",
    );
    const wasSaved = Array.isArray(savedOrders)
      ? savedOrders.some((savedOrder) => savedOrder.orderId === order.orderId)
      : false;

    if (!wasSaved) {
      throw new Error("The demo order could not be verified after saving.");
    }

    return order;
  } catch (error) {
    if (error instanceof Error && error.message.includes("demo order")) {
      throw error;
    }

    throw new Error("The demo order could not be saved. Please try again.", {
      cause: error,
    });
  }
}

export function getOrderById(orderId) {
  return getSavedOrders().find((order) => order.orderId === orderId) ?? null;
}

export function getOrderByNumber(orderNumber) {
  return (
    getSavedOrders().find((order) => order.orderNumber === orderNumber) ?? null
  );
}

function isOrderableCartItem(item) {
  return (
    item &&
    typeof item.mealId === "string" &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_CART_QUANTITY &&
    Boolean(getAvailableMeal(item.mealId))
  );
}

export function createOrderSnapshot({
  checkoutDetails,
  cartItems,
  deliveryFee = null,
}) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Your cart is empty. Add a meal before placing an order.");
  }

  if (!cartItems.every(isOrderableCartItem)) {
    throw new Error(
      "One or more meals are no longer available. Please return to your cart.",
    );
  }

  const requiredCheckoutFields = [
    "fullName",
    "phone",
    "state",
    "city",
    "streetAddress",
  ];
  if (
    !checkoutDetails ||
    requiredCheckoutFields.some(
      (field) =>
        typeof checkoutDetails[field] !== "string" ||
        !checkoutDetails[field].trim(),
    ) ||
    (checkoutDetails.email !== undefined &&
      typeof checkoutDetails.email !== "string") ||
    (checkoutDetails.deliveryInstructions !== undefined &&
      typeof checkoutDetails.deliveryInstructions !== "string")
  ) {
    throw new Error("Your checkout details are incomplete or invalid.");
  }

  const validatedItems = cartItems.map((item) => {
    const meal = getAvailableMeal(item.mealId);
    return {
      mealId: meal.id,
      name: meal.name,
      image: meal.image,
      unitPrice: meal.price,
      quantity: item.quantity,
      itemSubtotal: meal.price * item.quantity,
    };
  });
  const calculatedSubtotal = validatedItems.reduce(
    (total, item) => total + item.itemSubtotal,
    0,
  );

  const existingOrders = getSavedOrders();
  const createdAt = new Date();
  const validDeliveryFee =
    typeof deliveryFee === "number" &&
    Number.isFinite(deliveryFee) &&
    deliveryFee >= 0
      ? deliveryFee
      : null;

  return {
    orderId: generateOrderId(existingOrders),
    orderNumber: generateOrderNumber(existingOrders, createdAt),
    createdAt: createdAt.toISOString(),
    status: "demo_created",
    paymentStatus: "not_available",
    source: "frontend_demo",
    customer: {
      fullName: checkoutDetails.fullName.trim(),
      phone: checkoutDetails.phone.trim(),
      ...(checkoutDetails.email?.trim()
        ? { email: checkoutDetails.email.trim() }
        : {}),
    },
    delivery: {
      state: checkoutDetails.state,
      city: checkoutDetails.city.trim(),
      streetAddress: checkoutDetails.streetAddress.trim(),
      ...(checkoutDetails.deliveryInstructions?.trim()
        ? { deliveryInstructions: checkoutDetails.deliveryInstructions.trim() }
        : {}),
    },
    items: validatedItems,
    pricing: {
      currency: "NGN",
      subtotal: calculatedSubtotal,
      deliveryFee: validDeliveryFee,
      total:
        validDeliveryFee === null
          ? null
          : calculatedSubtotal + validDeliveryFee,
    },
  };
}

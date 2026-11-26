import { menuItems } from "../data/menu";

export const CART_STORAGE_KEY = "bukka_cart";
export const MAX_CART_QUANTITY = 99;

export function getAvailableMeal(mealId) {
  if (typeof mealId !== "string") {
    return null;
  }

  const meal = menuItems.find((item) => item.id === mealId);
  return meal?.available === true ? meal : null;
}

export function createCartItem(meal) {
  const availableMeal = getAvailableMeal(meal?.id);

  if (!availableMeal) {
    return null;
  }

  return {
    mealId: availableMeal.id,
    name: availableMeal.name,
    unitPrice: availableMeal.price,
    image: availableMeal.image,
    quantity: 1,
  };
}

export function sanitizeCartItems(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const validItems = new Map();

  value.forEach((item) => {
    const isValidItem =
      item &&
      typeof item.mealId === "string" &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity >= 1;
    const meal = isValidItem ? getAvailableMeal(item.mealId) : null;

    if (!meal) {
      return;
    }

    const existingItem = validItems.get(item.mealId);
    const nextQuantity = Math.min(
      MAX_CART_QUANTITY,
      (existingItem?.quantity ?? 0) + item.quantity,
    );
    validItems.set(item.mealId, {
      mealId: meal.id,
      name: meal.name,
      unitPrice: meal.price,
      image: meal.image,
      quantity: nextQuantity,
    });
  });

  return Array.from(validItems.values());
}

export function readCartFromStorage() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    return storedCart ? sanitizeCartItems(JSON.parse(storedCart)) : [];
  } catch {
    return [];
  }
}

export function getCartItemSubtotal(item) {
  if (
    !item ||
    !Number.isFinite(item.unitPrice) ||
    item.unitPrice < 0 ||
    !Number.isSafeInteger(item.quantity) ||
    item.quantity < 1 ||
    item.quantity > MAX_CART_QUANTITY
  ) {
    return 0;
  }

  return item.unitPrice * item.quantity;
}

export function getCartTotalQuantity(items) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartSubtotal(items) {
  return items.reduce((total, item) => total + getCartItemSubtotal(item), 0);
}

export function getDistinctMealCount(items) {
  return items.length;
}


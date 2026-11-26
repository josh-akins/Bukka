import {
  createCartItem,
  getAvailableMeal,
  MAX_CART_QUANTITY,
  sanitizeCartItems,
} from "../utils/cart";

export function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_TO_CART": {
      const newItem = createCartItem(action.payload);

      if (!newItem) {
        return state;
      }

      const existingItem = state.items.find(
        (item) => item.mealId === newItem.mealId,
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.mealId === newItem.mealId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        };
      }

      return { ...state, items: [...state.items, newItem] };
    }

    case "REMOVE_FROM_CART":
      return typeof action.payload === "string"
        ? {
            ...state,
            items: state.items.filter((item) => item.mealId !== action.payload),
          }
        : state;

    case "INCREASE_QUANTITY":
      return getAvailableMeal(action.payload)
        ? {
            ...state,
            items: state.items.map((item) =>
              item.mealId === action.payload && item.quantity < MAX_CART_QUANTITY
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            ),
          }
        : state;

    case "DECREASE_QUANTITY":
      return getAvailableMeal(action.payload)
        ? {
            ...state,
            items: state.items.map((item) =>
              item.mealId === action.payload && item.quantity > 1
                ? { ...item, quantity: item.quantity - 1 }
                : item,
            ),
          }
        : state;

    case "CLEAR_CART":
      return { ...state, items: [] };

    case "LOAD_CART":
      return { ...state, items: sanitizeCartItems(action.payload) };

    default:
      return state;
  }
}


import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { CartContext } from "./CartContext";
import { cartReducer } from "./cartReducer";
import {
  CART_STORAGE_KEY,
  getCartItemSubtotal,
  getCartSubtotal,
  getCartTotalQuantity,
  getDistinctMealCount,
  readCartFromStorage,
} from "../utils/cart";

function createInitialCartState() {
  return { items: readCartFromStorage() };
}

export default function CartProvider({ children }) {
  const [state, dispatch] = useReducer(
    cartReducer,
    undefined,
    createInitialCartState,
  );
  const skipNextPersist = useRef(false);

  useEffect(() => {
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Persistence is best-effort when storage is unavailable.
    }
  }, [state.items]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== CART_STORAGE_KEY && event.key !== null) {
        return;
      }

      skipNextPersist.current = true;
      dispatch({ type: "LOAD_CART", payload: readCartFromStorage() });
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const addItem = useCallback(
    (meal) => dispatch({ type: "ADD_TO_CART", payload: meal }),
    [],
  );
  const removeItem = useCallback(
    (mealId) => dispatch({ type: "REMOVE_FROM_CART", payload: mealId }),
    [],
  );
  const increaseQuantity = useCallback(
    (mealId) => dispatch({ type: "INCREASE_QUANTITY", payload: mealId }),
    [],
  );
  const decreaseQuantity = useCallback(
    (mealId) => dispatch({ type: "DECREASE_QUANTITY", payload: mealId }),
    [],
  );
  const clearCart = useCallback(() => dispatch({ type: "CLEAR_CART" }), []);
  const loadCart = useCallback(
    (items) => dispatch({ type: "LOAD_CART", payload: items }),
    [],
  );

  const totalQuantity = useMemo(
    () => getCartTotalQuantity(state.items),
    [state.items],
  );
  const subtotal = useMemo(() => getCartSubtotal(state.items), [state.items]);
  const distinctMealCount = useMemo(
    () => getDistinctMealCount(state.items),
    [state.items],
  );
  const value = useMemo(
    () => ({
      items: state.items,
      addItem,
      removeItem,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      loadCart,
      totalQuantity,
      subtotal,
      distinctMealCount,
      getItemSubtotal: getCartItemSubtotal,
    }),
    [
      state.items,
      addItem,
      removeItem,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      loadCart,
      totalQuantity,
      subtotal,
      distinctMealCount,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}


import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { menuItems } from "../data/menu";
import { WishlistContext } from "./WishlistContext";
import {
  readWishlistFromStorage,
  WISHLIST_STORAGE_KEY,
  writeWishlistToStorage,
} from "../utils/wishlist";

function resolveWishlistItems(mealIds) {
  return mealIds.map((mealId) => ({
    mealId,
    meal: menuItems.find((item) => item.id === mealId) ?? null,
  }));
}

export default function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(readWishlistFromStorage);
  const hasMounted = useRef(false);
  const skipNextPersist = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }

    writeWishlistToStorage(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === WISHLIST_STORAGE_KEY || event.key === null) {
        skipNextPersist.current = true;
        setWishlistIds(readWishlistFromStorage());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const addToWishlist = useCallback((meal) => {
    if (!meal || typeof meal.id !== "string" || !meal.id.trim()) {
      return;
    }

    setWishlistIds((currentIds) => {
      if (currentIds.includes(meal.id)) {
        return currentIds;
      }

      return [...currentIds, meal.id];
    });
  }, []);

  const removeFromWishlist = useCallback((mealId) => {
    setWishlistIds((currentIds) => {
      const nextIds = currentIds.filter((currentId) => currentId !== mealId);
      return nextIds.length === currentIds.length ? currentIds : nextIds;
    });
  }, []);

  const toggleWishlist = useCallback((meal) => {
    if (!meal || typeof meal.id !== "string" || !meal.id.trim()) {
      return;
    }

    setWishlistIds((currentIds) =>
      currentIds.includes(meal.id)
        ? currentIds.filter((currentId) => currentId !== meal.id)
        : [...currentIds, meal.id],
    );
  }, []);

  const isInWishlist = useCallback(
    (mealId) => wishlistIds.includes(mealId),
    [wishlistIds],
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds((currentIds) => (currentIds.length ? [] : currentIds));
  }, []);

  const wishlistItems = useMemo(
    () => resolveWishlistItems(wishlistIds),
    [wishlistIds],
  );

  const value = useMemo(
    () => ({
      items: wishlistItems,
      wishlistIds,
      wishlistItems,
      wishlistCount: wishlistIds.length,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist,
      clearWishlist,
    }),
    [
      wishlistItems,
      wishlistIds,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist,
      clearWishlist,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

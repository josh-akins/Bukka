export const WISHLIST_STORAGE_KEY = "bukka_wishlist";

function sanitizeWishlistIds(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value.filter(
        (mealId) => typeof mealId === "string" && mealId.trim().length > 0,
      ),
    ),
  );
}

export function readWishlistFromStorage() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    return storedWishlist
      ? sanitizeWishlistIds(JSON.parse(storedWishlist))
      : [];
  } catch {
    return [];
  }
}

export function writeWishlistToStorage(mealIds) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify(sanitizeWishlistIds(mealIds)),
    );
  } catch {
    // Persistence is best-effort when storage is unavailable.
  }
}

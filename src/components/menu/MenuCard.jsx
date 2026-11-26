import { Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import QuantitySelector from "../cart/QuantitySelector";
import { categories } from "../../data/menu";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import { formatNaira } from "../../utils/currency";

export default function MenuCard({ item }) {
  const {
    items,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isAvailable = item.available === true;
  const isWishlisted = isInWishlist(item.id);
  const cartItem = items.find((entry) => entry.mealId === item.id);
  const quantity = cartItem?.quantity ?? 0;
  const hasCartItem = quantity > 0;
  const categoryName =
    categories.find((category) => category.id === item.category)?.name ??
    item.category;

  return (
    <article className="group relative flex w-full max-w-sm flex-col items-center rounded-t-[3rem] rounded-b-[2.5rem] border border-gray-100 bg-white/80 px-6 pb-6 pt-20 text-center shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          toggleWishlist(item);
        }}
        className={`absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border bg-white/95 shadow-sm transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 motion-reduce:transition-none motion-reduce:transform-none ${
          isWishlisted
            ? "border-rose-200 text-rose-600"
            : "border-gray-200 text-gray-500 hover:text-rose-500"
        }`}
        aria-label={
          isWishlisted
            ? `Remove ${item.name} from wishlist`
            : `Save ${item.name} to wishlist`
        }
        title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
      >
        <Heart
          className="h-5 w-5 transition-transform duration-200 group-active:scale-90"
          fill={isWishlisted ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
      <Link
        to={`/menu/${item.id}`}
        aria-label={`View ${item.name}`}
        className="flex w-full flex-col items-center"
      >
        <div className="-mt-32 mb-3 flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl bg-gray-50 p-3 drop-shadow-2xl">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            decoding="async"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = "/images/smokeyJollofWithTurkey.png";
            }}
            className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3"
          />
        </div>

        <div className="mb-2 mt-1 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-800">
            {categoryName}
          </span>
          {!isAvailable && (
            <span className="inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
              Unavailable
            </span>
          )}
        </div>

        <h2 className="mb-1 line-clamp-1 text-base font-bold leading-snug text-gray-900">
          {item.name}
        </h2>
        <p className="mb-6 line-clamp-2 px-1 text-xs leading-relaxed text-gray-500">
          {item.description}
        </p>
      </Link>

      <div className="mt-auto flex w-full items-center justify-between border-t border-gray-100/60 pt-2">
        <span className="text-lg font-extrabold text-gray-900">
          {formatNaira(item.price)}
        </span>
        {isAvailable ? (
          <div className="relative h-9 min-w-[7rem]">
            <button
              type="button"
              onClick={() => addItem(item)}
              tabIndex={hasCartItem ? -1 : 0}
              aria-hidden={hasCartItem}
              aria-label={`Add ${item.name} to cart`}
              className={`absolute inset-0 flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#083324] px-3 text-white shadow-md transition-all duration-200 hover:bg-[#0c4a35] active:scale-95 motion-reduce:transition-none motion-reduce:transform-none ${
                hasCartItem
                  ? "pointer-events-none -translate-x-2 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <span className="text-xs font-semibold">Add</span>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>

            <div
              aria-hidden={!hasCartItem}
              className={`absolute inset-0 transition-all duration-200 motion-reduce:transition-none motion-reduce:transform-none ${
                hasCartItem
                  ? "translate-x-0 opacity-100"
                  : "pointer-events-none translate-x-2 opacity-0"
              }`}
            >
              <QuantitySelector
                mealName={item.name}
                quantity={quantity}
                onIncrease={() => increaseQuantity(item.id)}
                onDecrease={() => decreaseQuantity(item.id)}
                onRemove={() => removeItem(item.id)}
                isInteractive={hasCartItem}
              />
            </div>
          </div>
        ) : (
          <span className="rounded-full bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500">
            Unavailable
          </span>
        )}
      </div>
    </article>
  );
}

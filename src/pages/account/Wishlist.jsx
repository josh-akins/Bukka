import { Heart, HeartOff } from "lucide-react";
import { Link } from "react-router-dom";
import MenuCard from "../../components/menu/MenuCard";
import useWishlist from "../../hooks/useWishlist";

function EmptyWishlistState() {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm">
        <Heart className="h-8 w-8" fill="currentColor" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-emerald-950">
        Your wishlist is empty
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        Save meals you love and they will be waiting here whenever you are ready to order.
      </p>
      <Link
        to="/menu"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Browse menu
      </Link>
    </div>
  );
}

function StaleWishlistItem({ mealId, onRemove }) {
  return (
    <article className="flex min-h-80 flex-col items-center justify-center rounded-t-[3rem] rounded-b-[2.5rem] border border-gray-100 bg-white p-6 text-center shadow-xl">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500">
        <HeartOff className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-lg font-bold text-emerald-950">
        Saved meal unavailable
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        This meal is no longer available in the current menu, but you can remove its saved reference.
      </p>
      <p className="mt-3 break-all text-xs text-gray-500">Meal ID: {mealId}</p>
      <button
        type="button"
        onClick={() => onRemove(mealId)}
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Remove from wishlist
      </button>
    </article>
  );
}

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="wishlist-heading"
    >
      <div className="border-b border-gray-100 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account
        </p>
        <h1
          id="wishlist-heading"
          className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
        >
          Wishlist
        </h1>
        <p className="mt-3 max-w-2xl text-gray-600">
          Keep track of meals you want to revisit and order later.
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="mt-6">
          <EmptyWishlistState />
        </div>
      ) : (
        <div className="mt-6 grid min-w-0 grid-cols-1 justify-items-center gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistItems.map(({ mealId, meal }) =>
            meal ? (
              <MenuCard key={mealId} item={meal} />
            ) : (
              <StaleWishlistItem
                key={mealId}
                mealId={mealId}
                onRemove={removeFromWishlist}
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}

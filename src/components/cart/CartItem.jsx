import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const FALLBACK_IMAGE = "/images/smokeyJollofWithTurkey.png";

function formatNaira(value) {
  return `₦${value.toLocaleString("en-NG")}`;
}

export default function CartItem({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  getItemSubtotal,
}) {
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:p-5">
      <Link
        to={`/menu/${item.mealId}`}
        className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50/60 p-2 sm:h-28 sm:w-28"
        aria-label={`View ${item.name}`}
      >
        <img
          src={item.image}
          alt={item.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-contain"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          to={`/menu/${item.mealId}`}
          className="line-clamp-2 text-base font-bold text-emerald-950 hover:text-emerald-700"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-sm text-gray-500">
          {formatNaira(item.unitPrice)} each
        </p>

        <div className="mt-4 flex items-center gap-2 md:gap-3">
          <div className="inline-flex shrink-0 items-center rounded-full border border-gray-200 bg-gray-50 p-1">
            <button
              type="button"
              onClick={() => onDecrease(item.mealId)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-emerald-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:text-gray-300"
              aria-label={`Decrease ${item.name} quantity`}
              disabled={item.quantity <= 1}
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center text-sm font-bold text-gray-900">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onIncrease(item.mealId)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-emerald-900 transition-colors hover:bg-white"
              aria-label={`Increase ${item.name} quantity`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="ml-auto shrink-0 text-lg font-extrabold text-gray-900 md:hidden">
            {formatNaira(getItemSubtotal(item))}
          </p>

          <button
            type="button"
            onClick={() => onRemove(item.mealId)}
            className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 md:px-3"
            aria-label={`Remove ${item.name} from cart`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">Remove</span>
          </button>
        </div>
      </div>

      <p className="hidden shrink-0 text-left text-lg font-extrabold text-gray-900 md:block md:text-right">
        {formatNaira(getItemSubtotal(item))}
      </p>
    </article>
  );
}

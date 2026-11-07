import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({
  mealName,
  quantity,
  onIncrease,
  onDecrease,
  onRemove,
  isInteractive = true,
}) {
  const handleDecrease = () => {
    if (quantity <= 1) {
      onRemove();
      return;
    }

    onDecrease();
  };

  const tabIndex = isInteractive ? 0 : -1;

  return (
    <div className="inline-flex h-full w-full items-center justify-between rounded-full bg-[#083324] px-1.5 text-white shadow-md">
      <button
        type="button"
        onClick={handleDecrease}
        tabIndex={tabIndex}
        disabled={!isInteractive}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:cursor-default disabled:hover:bg-transparent motion-reduce:transition-none"
        aria-label={`Decrease ${mealName} quantity`}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-6 text-center text-xs font-bold"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        tabIndex={tabIndex}
        disabled={!isInteractive}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:cursor-default disabled:hover:bg-transparent motion-reduce:transition-none"
        aria-label={`Increase ${mealName} quantity`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

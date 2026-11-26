import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CartItem from "../components/cart/CartItem";
import OrderSummary from "../components/cart/OrderSummary";
import Container from "../components/SectionContainer";
import useCart from "../hooks/useCart";

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalQuantity,
    subtotal,
    distinctMealCount,
    getItemSubtotal,
  } = useCart();

  const handleClearCart = () => {
    if (window.confirm("Clear all items from your cart?")) {
      clearCart();
    }
  };

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <Link
          to="/menu"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-[#083324]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Continue shopping
        </Link>

        {items.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
              <ShoppingBag className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-emerald-950">
              Your cart is empty
            </h1>
            <p className="mt-3 text-gray-600">
              Add a meal from the menu and it will appear here.
            </p>
            <Link
              to="/menu"
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0c4a35]"
            >
              Browse the menu
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                {/* <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                </p> */}
                <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
                  Your cart
                </h1>
              </div>
              <button
                type="button"
                onClick={handleClearCart}
                className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear cart
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] lg:gap-10">
              <div className="min-w-0 space-y-4">
                {items.map((item) => (
                  <CartItem
                    key={item.mealId}
                    item={item}
                    onIncrease={increaseQuantity}
                    onDecrease={decreaseQuantity}
                    onRemove={removeItem}
                    getItemSubtotal={getItemSubtotal}
                  />
                ))}
              </div>

              <div className="lg:sticky lg:top-24">
                <OrderSummary
                  distinctMealCount={distinctMealCount}
                  totalQuantity={totalQuantity}
                  subtotal={subtotal}
                  actionDisabled={false}
                  onAction={() => navigate("/checkout")}
                  actionNote="Review your delivery details before placing your order."
                />
              </div>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}

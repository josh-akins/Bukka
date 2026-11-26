import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const CART_KEY = "bukka_cart";
const ORDERS_KEY = "bukka_orders";
const MEAL = {
  mealId: "meal-004",
  name: "Jollof Rice",
  unitPrice: 1800,
  image: "/images/jollof-rice.jpg",
  quantity: 2,
};

async function seedCart(page, item = MEAL) {
  await page.goto("/");
  await page.evaluate(
    ([key, cartItem]) => {
      window.localStorage.setItem(key, JSON.stringify([cartItem]));
    },
    [CART_KEY, item],
  );
  await page.reload();
}

async function fillValidCheckout(page) {
  await page.getByLabel("Full name").fill("Ada Lovelace");
  await page.getByLabel("Phone number").fill("08012345678");
  await page.getByLabel("Email address").fill("ada@example.com");
  await page.getByLabel("State").selectOption({ label: "Lagos" });
  await page.getByLabel("City or area").fill("Ikeja");
  await page.getByLabel("Street address").fill("12 Test Street");
  await page
    .getByLabel("Landmark or delivery instructions")
    .fill("Call at the gate");
}

async function readStoredState(page) {
  return page.evaluate(([cartKey, ordersKey]) => ({
    cart: JSON.parse(window.localStorage.getItem(cartKey) || "[]"),
    orders: JSON.parse(window.localStorage.getItem(ordersKey) || "[]"),
  }), [CART_KEY, ORDERS_KEY]);
}

test.describe("Phase 7B.3 checkout and order persistence regression", () => {
  test("blocks checkout with an empty cart and shows empty order history", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);

    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();

    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { name: "No orders yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse menu" })).toBeVisible();
  });

  test("filters an unavailable persisted cart item before checkout", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await seedCart(page, {
      mealId: "meal-079",
      name: "Unavailable meal",
      unitPrice: 999,
      image: "/images/unavailable.jpg",
      quantity: 1,
    });

    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByTitle("View cart")).toHaveAttribute(
      "aria-label",
      "Cart contains 0 items",
    );

    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/cart$/);
  });

  test("validates required and invalid checkout fields without creating an order", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedCart(page);
    await page.goto("/checkout");

    await page.getByRole("button", { name: "Review order" }).click();
    await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your phone number.", { exact: true })).toBeVisible();
    await expect(page.getByText("Select your state.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your city or area.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your street address.", { exact: true })).toBeVisible();

    await fillValidCheckout(page);
    await page.getByLabel("Email address").fill("not-an-email");
    await page.getByRole("button", { name: "Review order" }).click();
    await expect(page.getByText("Enter a valid email address.", { exact: true })).toBeVisible();

    const state = await readStoredState(page);
    expect(state.cart).toHaveLength(1);
    expect(state.orders).toHaveLength(0);
  });

  test("creates one persisted demo order, clears the cart, and retains its snapshot", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedCart(page);
    await page.goto("/checkout");
    await fillValidCheckout(page);
    await page.getByRole("button", { name: "Review order" }).click();

    await expect(page.getByRole("heading", { name: "Review your order" })).toBeVisible();
    await expect(page.getByText("Jollof Rice", { exact: true })).toBeVisible();
    await expect(page.getByText("Quantity:")).toBeVisible();

    const placeOrder = page.getByRole("button", { name: "Place Demo Order" });
    await placeOrder.dblclick();
    await expect(page).toHaveURL(/\/order-confirmation\/[^/]+$/);
    await expect(
      page.getByRole("heading", { name: "Order placed successfully!" }),
    ).toBeVisible();
    await expect(page.getByText("Ada Lovelace", { exact: true })).toBeVisible();
    await expect(page.getByText("Ikeja, Lagos", { exact: true })).toBeVisible();

    const state = await readStoredState(page);
    expect(state.cart).toEqual([]);
    expect(state.orders).toHaveLength(1);

    const [order] = state.orders;
    expect(order.orderId).toEqual(expect.any(String));
    expect(order.orderNumber).toMatch(/^BUK-\d{8}-[A-Z0-9]{6}$/);
    expect(order.status).toBe("demo_created");
    expect(order.source).toBe("frontend_demo");
    expect(order.customer).toMatchObject({
      fullName: "Ada Lovelace",
      phone: "08012345678",
      email: "ada@example.com",
    });
    expect(order.delivery).toMatchObject({
      state: "Lagos",
      city: "Ikeja",
      streetAddress: "12 Test Street",
      deliveryInstructions: "Call at the gate",
    });
    expect(order.items).toEqual([
      expect.objectContaining({
        mealId: "meal-004",
        name: "Jollof Rice",
        unitPrice: 1800,
        quantity: 2,
        itemSubtotal: 3600,
      }),
    ]);
    expect(order.pricing).toMatchObject({
      currency: "NGN",
      subtotal: 3600,
      deliveryFee: null,
      total: null,
    });

    await page.reload();
    await expect(page.getByText(order.orderNumber, { exact: true })).toBeVisible();

    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { name: "My Orders" })).toBeVisible();
    await expect(page.getByText(order.orderNumber, { exact: true })).toBeVisible();
    await expect(page.getByText("Showing 1 of 1 order", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "View details" }).click();
    await expect(page).toHaveURL(new RegExp(`/account/orders/${order.orderId}$`));
    await expect(page.getByRole("heading", { name: "Ordered meals" })).toBeVisible();
    await expect(page.getByText("Jollof Rice", { exact: true })).toBeVisible();
    await expect(page.getByText("12 Test Street", { exact: true })).toBeVisible();

    await page.goto(`/order-confirmation/${order.orderId}`);
    await expect(page.getByText(order.orderNumber, { exact: true })).toBeVisible();
  });

  test("shows a safe not-found state for unknown confirmation and order IDs", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);

    await page.goto("/order-confirmation/not-a-real-order");
    await expect(page.getByRole("heading", { name: "Order not found" })).toBeVisible();
    await expect(
      page.getByText("We could not find this saved demo order in local storage.", {
        exact: true,
      }),
    ).toBeVisible();

    await page.goto("/account/orders/not-a-real-order");
    await expect(page.getByRole("heading", { name: "Order not found" })).toBeVisible();
    await expect(
      page.getByText(
        "This order is not available in the saved order history for this browser.",
        { exact: true },
      ),
    ).toBeVisible();
  });
});

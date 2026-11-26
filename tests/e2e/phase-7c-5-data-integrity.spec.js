import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const CART_KEY = "bukka_cart";
const ORDERS_KEY = "bukka_orders";

const CANONICAL_MEAL = {
  mealId: "meal-004",
  name: "Jollof Rice",
  unitPrice: 1800,
  image: "/images/jollof-rice.jpg",
  quantity: 2,
};

async function seedStorage(page, values) {
  await page.goto("/");
  await page.evaluate((storageValues) => {
    window.localStorage.clear();
    Object.entries(storageValues).forEach(([key, value]) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    });
  }, values);
  await page.reload();
}

async function fillValidCheckout(page) {
  await page.getByLabel("Full name").fill("Ada Lovelace");
  await page.getByLabel("Phone number").fill("08012345678");
  await page.getByLabel("Email address").fill("ada@example.com");
  await page.getByLabel("State").selectOption({ label: "Lagos" });
  await page.getByLabel("City or area").fill("Ikeja");
  await page.getByLabel("Street address").fill("12 Test Street");
  await page.getByLabel("Landmark or delivery instructions").fill("Call at the gate");
}

test.describe("Phase 7C.5 data integrity and trust boundaries", () => {
  test("canonicalizes tampered cart fields and preserves valid items in mixed data", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [CART_KEY]: [
        {
          ...CANONICAL_MEAL,
          name: "Tampered meal",
          unitPrice: 1,
          image: "/images/tampered.jpg",
        },
        {
          mealId: "meal-079",
          name: "Unavailable meal",
          unitPrice: 999,
          image: "/images/unavailable.jpg",
          quantity: 1,
        },
        {
          mealId: "not-a-real-meal",
          name: "Unknown meal",
          unitPrice: 1,
          image: "/images/unknown.jpg",
          quantity: 1,
        },
        { mealId: "meal-005", quantity: 0 },
        { mealId: "meal-006", quantity: "2" },
      ],
    });

    await page.goto("/cart");
    const cartItem = page.locator("article").filter({ hasText: "Jollof Rice" }).first();
    await expect(cartItem).toBeVisible();
    await expect(cartItem.getByText("Jollof Rice", { exact: true })).toBeVisible();
    await expect(cartItem.getByText(/₦1,800/)).toBeVisible();
    await expect(cartItem.locator("img")).toHaveAttribute("src", "/images/jollof-rice.jpg");
    await expect(page.locator("article")).toHaveCount(1);

    const storedCart = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)), CART_KEY);
    expect(storedCart).toEqual([CANONICAL_MEAL]);
  });

  test("caps excessive quantities without allowing invalid numeric values into cart totals", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [CART_KEY]: [{ ...CANONICAL_MEAL, quantity: 1_000_000 }],
    });

    await page.goto("/cart");
    const cartItem = page.locator("article").filter({ hasText: "Jollof Rice" }).first();
    await expect(cartItem.getByText("99", { exact: true })).toBeVisible();
    await expect(page.getByRole("complementary").getByText(/178,200/)).toBeVisible();

    const storedCart = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)), CART_KEY);
    expect(storedCart[0]).toMatchObject({ mealId: "meal-004", quantity: 99, unitPrice: 1800 });
  });

  test("recalculates a validated order snapshot from catalog data", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [CART_KEY]: [{
        ...CANONICAL_MEAL,
        name: "Tampered meal",
        unitPrice: 1,
        image: "/images/tampered.jpg",
      }],
    });
    await page.goto("/checkout");
    await fillValidCheckout(page);
    await page.getByRole("button", { name: "Review order" }).click();
    await expect(page.getByRole("heading", { name: "Review your order" })).toBeVisible();
    await page.getByRole("button", { name: "Place Demo Order" }).dblclick();
    await expect(page).toHaveURL(/\/order-confirmation\/[^/]+$/);

    const order = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key))[0], ORDERS_KEY);
    expect(order.items).toEqual([
      expect.objectContaining({
        mealId: "meal-004",
        name: "Jollof Rice",
        unitPrice: 1800,
        image: "/images/jollof-rice.jpg",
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
  });

  test("filters inconsistent duplicate order records while preserving historical pricing", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    const historicalOrder = {
      orderId: "order-historical-integrity",
      orderNumber: "BUK-20260101-HISTORY",
      createdAt: "2026-01-01T10:00:00.000Z",
      status: "demo_created",
      paymentStatus: "not_available",
      source: "frontend_demo",
      customer: {
        fullName: "Ada Lovelace",
        phone: "08012345678",
        email: "ada@example.com",
      },
      delivery: {
        state: "Lagos",
        city: "Ikeja",
        streetAddress: "12 Test Street",
      },
      items: [{
        mealId: "meal-004",
        name: "Historical Jollof",
        image: "/images/historical.jpg",
        unitPrice: 1234,
        quantity: 2,
        itemSubtotal: 2468,
      }],
      pricing: {
        currency: "NGN",
        subtotal: 2468,
        deliveryFee: null,
        total: null,
      },
    };
    const inconsistentOrder = {
      ...historicalOrder,
      orderId: "order-inconsistent",
      orderNumber: "BUK-20260101-BROKEN",
      items: [{ ...historicalOrder.items[0], itemSubtotal: 1 }],
      pricing: { ...historicalOrder.pricing, subtotal: 1 },
    };

    await seedStorage(page, {
      [ORDERS_KEY]: [historicalOrder, { ...historicalOrder, orderNumber: "BUK-20260101-DUPLICATE" }, inconsistentOrder],
    });
    await page.goto("/account/orders");
    await expect(page.getByText("BUK-20260101-HISTORY", { exact: true })).toBeVisible();
    await expect(page.getByText("BUK-20260101-DUPLICATE", { exact: true })).toHaveCount(0);
    await expect(page.getByText("BUK-20260101-BROKEN", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Showing 1 of 1 order", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "View details" }).click();
    await expect(page.getByRole("paragraph").filter({ hasText: /1,234/ })).toBeVisible();
    await expect(page.getByRole("definition").filter({ hasText: /2,468/ })).toBeVisible();
  });
});

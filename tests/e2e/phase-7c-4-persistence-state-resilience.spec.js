import { expect, test } from "@playwright/test";

const CART_KEY = "bukka_cart";
const PROFILE_KEY = "bukka_customer_profile";
const WISHLIST_KEY = "bukka_wishlist";
const ADDRESSES_KEY = "bukka_addresses";
const BOOKINGS_KEY = "bukka_bookings";
const SETTINGS_KEY = "bukka_customer_settings";
const ORDERS_KEY = "bukka_orders";

const CART_ITEM = {
  mealId: "meal-004",
  name: "Jollof Rice",
  unitPrice: 1800,
  image: "/images/jollof-rice.jpg",
  quantity: 1,
};

const PROFILE = {
  fullName: "Ada Lovelace",
  email: "ada@example.com",
  phone: "08012345678",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

async function openTwoPages(browser, firstRoute, secondRoute) {
  const context = await browser.newContext();
  const writer = await context.newPage();
  const reader = await context.newPage();

  await writer.goto(firstRoute);
  await reader.goto(secondRoute);

  return { context, writer, reader };
}

test.describe("Phase 7C.4 persistence and state resilience", () => {
  test("synchronizes cart updates, key removal, clear events, and ignores unrelated storage events", async ({
    browser,
  }) => {
    const { context, writer, reader } = await openTwoPages(browser, "/", "/cart");

    try {
      await writer.waitForFunction((key) => window.localStorage.getItem(key) === "[]", CART_KEY);
      await expect(reader.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
      await writer.evaluate(([key, value]) => {
        window.localStorage.setItem(key, JSON.stringify(value));
      }, [CART_KEY, [CART_ITEM]]);
      await expect(reader.getByText("Jollof Rice", { exact: true })).toBeVisible();

      await writer.evaluate(() => {
        window.localStorage.setItem("bukka_unrelated_key", "unchanged");
      });
      await expect(reader.getByText("Jollof Rice", { exact: true })).toBeVisible();

      await writer.evaluate((key) => window.localStorage.removeItem(key), CART_KEY);
      await expect(reader.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();

      await writer.evaluate(([key, value]) => {
        window.localStorage.setItem(key, JSON.stringify(value));
      }, [CART_KEY, [CART_ITEM]]);
      await expect(reader.getByText("Jollof Rice", { exact: true })).toBeVisible();

      await writer.evaluate(() => window.localStorage.clear());
      await expect(reader.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("synchronizes profile changes and recovers after key removal and localStorage.clear", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const writer = await context.newPage();
    await writer.goto("/");
    await writer.evaluate(([key, value]) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    }, [PROFILE_KEY, PROFILE]);
    const reader = await context.newPage();
    await reader.goto("/account/profile");

    try {
      await expect(reader.getByText("Ada Lovelace", { exact: true })).toBeVisible();

      const updatedProfile = { ...PROFILE, fullName: "Grace Hopper" };
      await writer.evaluate(([key, value]) => {
        window.localStorage.setItem(key, JSON.stringify(value));
      }, [PROFILE_KEY, updatedProfile]);
      await expect(reader.getByText("Grace Hopper", { exact: true })).toBeVisible();

      await writer.evaluate((key) => window.localStorage.removeItem(key), PROFILE_KEY);
      await expect(reader.getByRole("heading", { name: "Complete your profile" })).toBeVisible();

      await writer.evaluate(([key, value]) => {
        window.localStorage.setItem(key, JSON.stringify(value));
      }, [PROFILE_KEY, PROFILE]);
      await expect(reader.getByText("Ada Lovelace", { exact: true })).toBeVisible();

      await writer.evaluate(() => window.localStorage.clear());
      await expect(reader.getByRole("heading", { name: "Complete your profile" })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("falls back safely for malformed and unexpected persisted values", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error));
    await page.goto("/");

    await page.evaluate((keys) => {
      window.localStorage.setItem(keys.cart, "not-json");
      window.localStorage.setItem(keys.profile, JSON.stringify([]));
      window.localStorage.setItem(keys.wishlist, JSON.stringify({ mealId: "meal-004" }));
      window.localStorage.setItem(keys.addresses, JSON.stringify({ addressId: "address-1" }));
      window.localStorage.setItem(keys.bookings, JSON.stringify([null, { bookingId: 42 }]));
      window.localStorage.setItem(keys.settings, JSON.stringify({ orderUpdates: "yes" }));
      window.localStorage.setItem(keys.orders, JSON.stringify({ orderId: "order-1" }));
    }, {
      cart: CART_KEY,
      profile: PROFILE_KEY,
      wishlist: WISHLIST_KEY,
      addresses: ADDRESSES_KEY,
      bookings: BOOKINGS_KEY,
      settings: SETTINGS_KEY,
      orders: ORDERS_KEY,
    });

    await page.reload();
    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await page.goto("/account/profile");
    await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeVisible();
    await page.goto("/account/wishlist");
    await expect(page.getByRole("heading", { name: "Your wishlist is empty" })).toBeVisible();
    await page.goto("/account/addresses");
    await expect(page.getByRole("heading", { name: "No saved addresses" })).toBeVisible();
    await page.goto("/account/bookings");
    await expect(page.getByRole("heading", { name: "No bookings yet" })).toBeVisible();
    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { name: "No orders yet" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("remains usable when storage reads and writes throw", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error));
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw new Error("Storage read blocked");
      };
      Storage.prototype.setItem = () => {
        throw new Error("Storage write blocked");
      };
      Storage.prototype.removeItem = () => {
        throw new Error("Storage removal blocked");
      };
    });

    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await page.goto("/account/profile");
    await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeVisible();
    await page.goto("/account/settings");
    await expect(page.getByRole("switch", { name: "Order updates" })).toHaveAttribute("aria-checked", "true");
    expect(pageErrors).toEqual([]);
  });
});

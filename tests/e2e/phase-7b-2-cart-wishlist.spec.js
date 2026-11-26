import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const CART_KEY = "bukka_cart";
const WISHLIST_KEY = "bukka_wishlist";
const MEAL_NAME = "Jollof Rice";
const MEAL_ID = "meal-004";

function mealCard(page) {
  return page
    .locator("article")
    .filter({ has: page.getByRole("link", { name: `View ${MEAL_NAME}` }) })
    .first();
}

async function openWishlistFromHeader(page) {
  await page.getByRole("button", { name: "Open account menu" }).click();
  const accountMenu = page.getByRole("menu", { name: "Account menu" });
  await accountMenu.getByRole("menuitem", { name: "Wishlist", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/wishlist$/);
}

function cartSummary(page) {
  return page
    .getByRole("complementary")
    .filter({ has: page.getByRole("heading", { name: "Order summary" }) });
}

async function expectCartSummary(page, { items, meals, subtotal }) {
  const summary = cartSummary(page);
  await expect(summary.locator("dd").nth(0)).toHaveText(String(items));
  await expect(summary.locator("dd").nth(1)).toHaveText(String(meals));
  await expect(summary.locator("dd").nth(2)).toHaveText(subtotal);
}

test.describe("Phase 7B.2 cart regression", () => {
  test("adds from a menu card, merges the same meal, and persists after reload", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");

    const card = mealCard(page);
    await card.getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await expect(
      page.getByRole("link", { name: "Cart contains 1 item" }),
    ).toBeVisible();

    await page.goto(`/menu/${MEAL_ID}`);
    await page.getByRole("button", { name: `Increase ${MEAL_NAME} quantity` }).click();
    await expect(
      page.getByRole("link", { name: "Cart contains 2 items" }),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("link", { name: "Cart contains 2 items" }),
    ).toBeVisible();

    await page.getByTitle("View cart").click();
    await expect(page.locator("article")).toHaveCount(1);
    await expect(page.getByRole("link", { name: `View ${MEAL_NAME}` }).first()).toBeVisible();
    await expectCartSummary(page, {
      items: 2,
      meals: 1,
      subtotal: "₦3,600",
    });
  });

  test("cart quantity controls update totals and enforce the quantity-one boundary", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(`/menu/${MEAL_ID}`);
    await page.getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await page.getByTitle("View cart").click();

    const item = page.locator("article").filter({ hasText: MEAL_NAME }).first();
    await expect(item.getByText("1", { exact: true })).toBeVisible();
    await expectCartSummary(page, {
      items: 1,
      meals: 1,
      subtotal: "₦1,800",
    });

    await item.getByRole("button", { name: `Increase ${MEAL_NAME} quantity` }).click();
    await expect(item.getByText("2", { exact: true })).toBeVisible();
    await expectCartSummary(page, {
      items: 2,
      meals: 1,
      subtotal: "₦3,600",
    });

    await item.getByRole("button", { name: `Decrease ${MEAL_NAME} quantity` }).click();
    await expect(item.getByText("1", { exact: true })).toBeVisible();
    await expect(
      item.getByRole("button", { name: `Decrease ${MEAL_NAME} quantity` }),
    ).toBeDisabled();
    await expectCartSummary(page, {
      items: 1,
      meals: 1,
      subtotal: "₦1,800",
    });
  });

  test("cart removal, clear confirmation, empty state, and menu navigation work", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    await mealCard(page).getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await page.getByTitle("View cart").click();

    await page.getByRole("button", { name: `Remove ${MEAL_NAME} from cart` }).click();
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await page.getByRole("link", { name: "Browse the menu" }).click();
    await expect(page).toHaveURL(/\/menu$/);

    await mealCard(page).getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await page.getByTitle("View cart").click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Clear cart", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart contains 0 items" })).toBeVisible();
  });

  test("meal details can add an available meal and unavailable meals cannot be added", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(`/menu/${MEAL_ID}`);
    await expect(page.getByRole("heading", { name: MEAL_NAME, exact: true })).toBeVisible();
    await page.getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await expect(page.getByRole("link", { name: "Cart contains 1 item" })).toBeVisible();

    await page.goto("/menu/meal-079");
    await expect(page.getByText("Ordering unavailable", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Add .* to cart/ })).toHaveCount(0);
  });
});

test.describe("Phase 7B.2 wishlist regression", () => {
  test("wishlist toggles from a menu card, persists, and links to meal details", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");

    const card = mealCard(page);
    await card.getByRole("button", { name: `Save ${MEAL_NAME} to wishlist` }).click();
    await expect(
      card.getByRole("button", { name: `Remove ${MEAL_NAME} from wishlist` }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart contains 0 items" })).toBeVisible();

    await page.reload();
    await expect(
      mealCard(page).getByRole("button", { name: `Remove ${MEAL_NAME} from wishlist` }),
    ).toBeVisible();

    await openWishlistFromHeader(page);
    await expect(page.getByRole("heading", { name: "Wishlist", exact: true })).toBeVisible();
    const wishlistCard = page.locator("article").filter({ hasText: MEAL_NAME }).first();
    await expect(wishlistCard.getByRole("link", { name: `View ${MEAL_NAME}` })).toBeVisible();
    await wishlistCard.getByRole("link", { name: `View ${MEAL_NAME}` }).click();
    await expect(page).toHaveURL(new RegExp(`/menu/${MEAL_ID}$`));
  });

  test("wishlist removal produces the empty state and Browse menu navigation", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    const card = mealCard(page);
    await card.getByRole("button", { name: `Save ${MEAL_NAME} to wishlist` }).click();
    await card.getByRole("button", { name: `Remove ${MEAL_NAME} from wishlist` }).click();
    await expect(
      card.getByRole("button", { name: `Save ${MEAL_NAME} to wishlist` }),
    ).toBeVisible();

    await openWishlistFromHeader(page);
    await expect(page.getByRole("heading", { name: "Your wishlist is empty" })).toBeVisible();
    await page.getByRole("link", { name: "Browse menu" }).click();
    await expect(page).toHaveURL(/\/menu$/);
  });

  test("wishlist handles stale saved meal IDs and removes them safely", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await page.evaluate((key) => {
      window.localStorage.setItem(key, JSON.stringify(["missing-meal-id"]));
    }, WISHLIST_KEY);
    await page.reload();
    await openWishlistFromHeader(page);

    await expect(page.getByRole("heading", { name: "Saved meal unavailable" })).toBeVisible();
    await expect(page.getByText("Meal ID: missing-meal-id", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Remove from wishlist" }).click();
    await expect(page.getByRole("heading", { name: "Your wishlist is empty" })).toBeVisible();
  });
});

test.describe("Phase 7B.2 cart and wishlist integration", () => {
  test("cart and wishlist remain independent while synchronizing across navigation", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    const card = mealCard(page);

    await card.getByRole("button", { name: `Save ${MEAL_NAME} to wishlist` }).click();
    await expect(page.getByRole("link", { name: "Cart contains 0 items" })).toBeVisible();
    await card.getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await expect(page.getByRole("link", { name: "Cart contains 1 item" })).toBeVisible();
    await expect(
      card.getByRole("button", { name: `Remove ${MEAL_NAME} from wishlist` }),
    ).toBeVisible();

    await openWishlistFromHeader(page);
    await expect(page.locator("article").filter({ hasText: MEAL_NAME })).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Cart contains 1 item" })).toBeVisible();

    await page.getByTitle("View cart").click();
    await expect(page.locator("article")).toHaveCount(1);
    await expectCartSummary(page, {
      items: 1,
      meals: 1,
      subtotal: "₦1,800",
    });
  });

  test("cart and wishlist storage keys remain separate in the isolated browser context", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    const card = mealCard(page);
    await card.getByRole("button", { name: `Add ${MEAL_NAME} to cart` }).click();
    await card.getByRole("button", { name: `Save ${MEAL_NAME} to wishlist` }).click();

    const storedState = await page.evaluate(
      ([cartKey, wishlistKey]) => ({
        cart: JSON.parse(window.localStorage.getItem(cartKey) || "[]"),
        wishlist: JSON.parse(window.localStorage.getItem(wishlistKey) || "[]"),
      }),
      [CART_KEY, WISHLIST_KEY],
    );

    expect(storedState.cart).toHaveLength(1);
    expect(storedState.cart[0].mealId).toBe(MEAL_ID);
    expect(storedState.wishlist).toEqual([MEAL_ID]);
  });
});

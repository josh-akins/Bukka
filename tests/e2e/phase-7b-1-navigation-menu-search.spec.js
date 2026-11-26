import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const PRIMARY_ROUTES = [
  ["Home", "/"],
  ["Menu", "/menu"],
  ["Chef's Specials", "/chefs-specials"],
  ["About Us", "/about"],
];

const ACCOUNT_ROUTES = [
  ["Profile", "/account/profile"],
  ["Orders", "/account/orders"],
  ["Wishlist", "/account/wishlist"],
  ["Bookings", "/account/bookings"],
  ["Addresses", "/account/addresses"],
  ["Settings", "/account/settings"],
];

async function expectMenuPage(page) {
  await expect(
    page.getByRole("heading", { name: "Our Menu", exact: true }),
  ).toBeVisible();
  await expect(page.locator("article").first()).toBeVisible();
}

async function expectMenuRange(page, range, total = 86) {
  await expect(
    page.getByText(new RegExp(`Showing\\s+${range}\\s+of\\s+${total} matching meals`)),
  ).toBeVisible();
}

test.describe("Phase 7B.1 navigation regression", () => {
  test("desktop logo, primary navigation, Get Started, and cart navigate correctly", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);

    const logo = page.locator('a:has(img[alt="logo"])').first();
    await page.goto("/menu");
    await logo.click();
    await expect(page).toHaveURL(/\/$/);

    const primaryNavigation = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    for (const [label, route] of PRIMARY_ROUTES.slice(1)) {
      await page.goto("/");
      await primaryNavigation.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${route.replace("/", "\\/")}$`));
    }

    await page.goto("/");
    await page.getByRole("link", { name: "Get Started", exact: true }).click();
    await expect(page).toHaveURL(/\/menu$/);

    await page.goto("/");
    await page.getByTitle("View cart").click();
    await expect(page).toHaveURL(/\/cart$/);
  });

  test("desktop account dropdown links navigate to each account page", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);

    for (const [label, route] of ACCOUNT_ROUTES) {
      await page.goto("/");
      await page.getByRole("button", { name: "Open account menu" }).click();
      const accountMenu = page.getByRole("menu", { name: "Account menu" });
      await expect(accountMenu).toBeVisible();
      await accountMenu.getByRole("menuitem", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}$`));
      await expect(page.getByRole("menu", { name: "Account menu" })).toBeHidden();
    }
  });

  test("mobile hamburger navigation opens, closes, navigates, and preserves Get Started", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);

    for (const [label, route] of PRIMARY_ROUTES) {
      await page.goto("/");
      const openMenuButton = page.getByRole("button", {
        name: "Open navigation menu",
      });
      await openMenuButton.click();
      const mobileNavigation = page.getByRole("navigation", {
        name: "Mobile primary navigation",
      });
      await expect(mobileNavigation).toBeVisible();
      await mobileNavigation.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(
        route === "/" ? /\/$/ : new RegExp(`${route.replaceAll("/", "\\/")}$`),
      );
      await expect(mobileNavigation).toBeHidden();
    }

    await page.goto("/");
    const openMenuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await openMenuButton.click();
    const mobileNavigation = page.getByRole("navigation", {
      name: "Mobile primary navigation",
    });
    await page.keyboard.press("Escape");
    await expect(mobileNavigation).toBeHidden();

    await openMenuButton.click();
    await page.getByRole("link", { name: "Get Started", exact: true }).click();
    await expect(page).toHaveURL(/\/menu$/);
    await expect(mobileNavigation).toBeHidden();
  });
});

test.describe("Phase 7B.1 menu browsing regression", () => {
  test("menu renders meals and pagination changes the visible page", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    await expectMenuPage(page);
    await expect(page.locator("article")).toHaveCount(12);
    await expectMenuRange(page, "1–12");

    const pagination = page.getByRole("navigation", { name: "Menu pagination" });
    await expect(pagination.getByRole("button", { name: "Go to page 8" })).toBeVisible();
    await pagination.getByRole("button", { name: "Go to next page" }).click();
    await expect(pagination.getByRole("button", { name: "Go to page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expectMenuRange(page, "13–24");
    await expect(page.locator("article")).toHaveCount(12);

    await pagination.getByRole("button", { name: "Go to page 8" }).click();
    await expectMenuRange(page, "85–86");
    await expect(page.locator("article")).toHaveCount(2);
  });

  test("category, price, featured, day, and clear filters update the results", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/menu");
    await expectMenuPage(page);

    await page.getByRole("button", { name: "Rice", exact: true }).click();
    await expectMenuRange(page, "1–12", 12);
    await expect(page.locator("article")).toHaveCount(12);
    await expect(page.getByText("Chicken and Beef Stew", { exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: "All categories", exact: true }).click();
    await page.locator("#min-price").fill("500");
    await page.locator("#max-price").fill("500");
    await expectMenuRange(page, "1–1", 1);
    await expect(page.getByRole("heading", { name: "Egg", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Clear filters", exact: true }).click();
    await expectMenuRange(page, "1–12");

    await page.getByLabel("Featured meals only").check();
    await expectMenuRange(page, "1–9", 9);
    await expect(page.locator("article")).toHaveCount(9);

    await page.getByRole("button", { name: "Clear filters", exact: true }).click();
    await page.getByLabel("Wednesday").check();
    await expectMenuRange(page, "1–12", 76);
    await expect(page.getByText("of 76 matching meals")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters", exact: true }).click();
    await expectMenuRange(page, "1–12");
    await expect(page.getByRole("button", { name: "Clear filters", exact: true })).toHaveCount(0);
  });

  test("mobile filter controls open and empty results are handled gracefully", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/menu");
    await expectMenuPage(page);

    const filterToggle = page.getByRole("button", { name: "Show filters" });
    await filterToggle.click();
    await expect(page.getByRole("button", { name: "Hide filters" })).toBeVisible();
    await expect(page.locator("#menu-filters")).toBeVisible();

    await page.getByLabel("Search meals by name or description").fill("no such bukka meal");
    await expect(page.getByRole("heading", { name: "No meals match your filters" })).toBeVisible();
    await expect(page.locator("article")).toHaveCount(0);
    await page.getByRole("button", { name: "View all available meals" }).click();
    await expectMenuRange(page, "1–12");
  });
});

test.describe("Phase 7B.1 search regression", () => {
  test("desktop navbar search submits a valid query and result links navigate", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");

    const search = page.getByRole("textbox", { name: "Search dishes" });
    await search.fill("Jollof Rice");
    await search.press("Enter");
    await expect(page).toHaveURL(/\/menu\?search=Jollof(?:%20|\+)Rice$/);
    await expectMenuPage(page);
    await expect(page.getByText("Jollof Rice", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Rice", exact: true }).click();
    await expectMenuRange(page, "1–4", 4);
    await expect(page.locator("article")).toHaveCount(4);

    await page.getByRole("link", { name: "View Jollof Rice", exact: true }).first().click();
    await expect(page).toHaveURL(/\/menu\/meal-\d+$/);
  });

  test("mobile search submits, supports no-match results, and does not break menu navigation", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/");

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const mobileSearch = page.locator("#mobile-menu-search");
    await mobileSearch.fill("Jollof Rice");
    await mobileSearch.press("Enter");
    await expect(page).toHaveURL(/\/menu\?search=Jollof(?:%20|\+)Rice$/);
    await expectMenuPage(page);
    await expect(page.getByText("Jollof Rice", { exact: true }).first()).toBeVisible();

    await page.getByLabel("Search meals by name or description").fill("not-a-real-meal");
    await expect(page.getByRole("heading", { name: "No meals match your filters" })).toBeVisible();
    await expect(page.getByText("Showing 0 matching meals", { exact: true })).toBeVisible();
  });
});

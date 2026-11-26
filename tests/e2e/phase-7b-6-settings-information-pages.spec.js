import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const SETTINGS_KEY = "bukka_customer_settings";
const PROFILE_KEY = "bukka_customer_profile";
const ADDRESSES_KEY = "bukka_addresses";
const CART_KEY = "bukka_cart";

const DEFAULT_SETTINGS = {
  orderUpdates: true,
  bookingUpdates: true,
  promotionalEmails: false,
  newsletterSubscription: false,
};

const PROFILE = {
  fullName: "Ada Lovelace",
  email: "ada@example.com",
  phone: "08012345678",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

const HOME_ADDRESS = {
  addressId: "address-home",
  label: "Home",
  recipientName: "Ada Lovelace",
  phone: "08012345678",
  addressLine1: "1 Home Street",
  addressLine2: "Flat 2",
  city: "Ikeja",
  state: "Lagos",
  landmark: "Near the gate",
  deliveryInstructions: "Call on arrival",
  isDefault: true,
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

const CART_ITEM = {
  mealId: "meal-004",
  name: "Jollof Rice",
  unitPrice: 1800,
  image: "/images/jollof-rice.jpg",
  quantity: 1,
};

async function seedStorage(page, values = {}) {
  await page.goto("/");
  await page.evaluate((storageValues) => {
    window.localStorage.clear();
    Object.entries(storageValues).forEach(([key, value]) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    });
  }, values);
  await page.reload();
}

async function expectNoPageErrors(page, action) {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await action();
  expect(pageErrors).toEqual([]);
}

test.describe("Phase 7B.6 settings, information pages, and final integration", () => {
  test("renders, persists, resets, and isolates communication settings", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [CART_KEY]: [CART_ITEM],
      [PROFILE_KEY]: PROFILE,
    });
    await page.goto("/account/settings");

    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    const switches = {
      order: page.getByRole("switch", { name: "Order updates" }),
      booking: page.getByRole("switch", { name: "Booking updates" }),
      promotional: page.getByRole("switch", { name: "Promotional emails" }),
      newsletter: page.getByRole("switch", { name: "Newsletter subscription" }),
    };
    await expect(switches.order).toHaveAttribute("aria-checked", "true");
    await expect(switches.booking).toHaveAttribute("aria-checked", "true");
    await expect(switches.promotional).toHaveAttribute("aria-checked", "false");
    await expect(switches.newsletter).toHaveAttribute("aria-checked", "false");

    await page.getByRole("tab", { name: "Security" }).click();
    await expect(page.getByRole("tabpanel")).toContainText("Authentication and backend account security");
    await page.getByRole("tab", { name: "Communication" }).click();

    await switches.order.click();
    await switches.booking.click();
    await switches.promotional.click();
    await switches.newsletter.click();
    await expect(page.getByRole("status")).toContainText("preference updated");

    await page.reload();
    await expect(switches.order).toHaveAttribute("aria-checked", "false");
    await expect(switches.booking).toHaveAttribute("aria-checked", "false");
    await expect(switches.promotional).toHaveAttribute("aria-checked", "true");
    await expect(switches.newsletter).toHaveAttribute("aria-checked", "true");

    await page.goto("/account/profile");
    await expect(page.getByText(PROFILE.fullName, { exact: true })).toBeVisible();
    await page.goto("/account/settings");
    await page.getByRole("button", { name: "Reset to defaults", exact: true }).click();
    const resetDialog = page.getByRole("dialog", { name: "Reset preferences to defaults?" });
    await expect(resetDialog).toBeVisible();
    await resetDialog.getByRole("button", { name: "Reset to defaults", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Preferences reset to defaults.");

    await expect(switches.order).toHaveAttribute("aria-checked", "true");
    await expect(switches.booking).toHaveAttribute("aria-checked", "true");
    await expect(switches.promotional).toHaveAttribute("aria-checked", "false");
    await expect(switches.newsletter).toHaveAttribute("aria-checked", "false");

    const stored = await page.evaluate(
      (keys) =>
        Object.fromEntries(
          keys.map((key) => [key, JSON.parse(window.localStorage.getItem(key))]),
        ),
      [SETTINGS_KEY, PROFILE_KEY, CART_KEY],
    );
    expect(stored[SETTINGS_KEY]).toEqual(DEFAULT_SETTINGS);
    expect(stored[PROFILE_KEY]).toEqual(PROFILE);
    expect(stored[CART_KEY]).toEqual([CART_ITEM]);
  });

  test("renders informational routes and preserves footer navigation", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const routes = [
      ["/about", "The taste of home, made easier to discover."],
      ["/chefs-specials", "Something special is cooking."],
      ["/faqs", "How can we help?"],
      ["/contact", "We'd love to hear from you."],
      ["/privacy-policy", "Privacy Policy"],
      ["/terms-of-service", "Terms of Service"],
    ];

    for (const [route, heading] of routes) {
      await expectNoPageErrors(page, async () => {
        await page.goto(route);
        await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      });
    }

    const footer = page.locator("footer");
    const footerLinks = await footer.locator("a").evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    );
    expect(footerLinks).toEqual(expect.arrayContaining([
      "/",
      "/menu",
      "/book-a-table",
      "/about",
      "/chefs-specials",
      "/faqs",
      "/privacy-policy",
      "/terms-of-service",
      "/contact",
    ]));
    expect(footerLinks).not.toContain("#");
    await expect(footer.getByRole("link", { name: "Bukka home" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Bukka home" })).toHaveAttribute("href", "/");
    await expect(footer.locator('span[aria-hidden="true"]')).toHaveCount(3);
  });

  test("supports FAQ search, category filtering, expansion, empty results, and reset", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/faqs");

    const orderingQuestion = page.getByRole("button", { name: "How do I place an order?" });
    await orderingQuestion.click();
    await expect(orderingQuestion).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#faq-ordering-0-answer")).toBeVisible();

    await page.getByRole("button", { name: "Reservations", exact: true }).click();
    await expect(page.getByRole("button", { name: "How do I book a table?" })).toBeVisible();
    await expect(page.getByRole("button", { name: "How do I place an order?" })).toHaveCount(0);

    await page.getByRole("button", { name: "All questions", exact: true }).click();
    const search = page.getByLabel("Search frequently asked questions");
    await search.fill("newsletter");
    await expect(page.getByRole("heading", { name: "Newsletter and Preferences" })).toBeVisible();
    await expect(page.getByText(/Showing \d+ answers?/)).toBeVisible();

    await search.fill("no-such-bukka-question");
    await expect(page.getByRole("heading", { name: "No matching questions" })).toBeVisible();
    await page.getByRole("button", { name: "Show all questions" }).click();
    await expect(page.getByRole("heading", { name: "Ordering and Checkout" })).toBeVisible();
    await expect(search).toHaveValue("");
  });

  test("validates and completes the local contact enquiry flow", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/contact");
    await expect(page.getByRole("heading", { name: "We'd love to hear from you.", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Submit demo enquiry" }).click();
    await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your email address.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter a subject for your message.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter a message.", { exact: true })).toBeVisible();

    await page.getByLabel("Full name").fill("Ada Lovelace");
    await page.getByLabel("Email address").fill("not-an-email");
    await page.getByLabel("Subject").fill("A question");
    await page.locator("#contact-message").fill("Please share more information.");
    await page.getByRole("button", { name: "Submit demo enquiry" }).click();
    await expect(page.getByText("Enter a valid email address.", { exact: true })).toBeVisible();

    await page.getByLabel("Email address").fill("ada@example.com");
    await page.getByRole("button", { name: "Submit demo enquiry" }).click();
    await expect(page.getByRole("status")).toContainText("Thanks for getting in touch.");
    await expect(page.getByText(/not been delivered to a real restaurant/)).toBeVisible();
    await page.getByRole("button", { name: "Send another message" }).click();
    await expect(page.getByRole("heading", { name: "Send us a message" })).toBeVisible();
  });

  test("keeps mobile navigation, account/cart controls, and footer usable", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/about");

    const openMenu = page.getByRole("button", { name: "Open navigation menu" });
    await openMenu.click();
    const mobileNavigation = page.getByRole("navigation", { name: "Mobile primary navigation" });
    await expect(mobileNavigation.getByRole("link")).toHaveCount(4);
    for (const label of ["Home", "Menu", "Chef's Specials", "About Us"]) {
      await expect(mobileNavigation.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Get Started", exact: true })).toHaveAttribute("href", "/menu");

    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
    await expect(mobileNavigation).toHaveCount(0);

    await page.getByRole("button", { name: "Open account menu" }).click();
    await expect(page.getByRole("menu", { name: "Account menu" })).toBeVisible();
    await page.getByRole("menu", { name: "Account menu" }).getByRole("menuitem", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/account\/profile$/);

    await page.getByRole("link", { name: /Cart contains/ }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();

    const footer = page.locator("footer");
    await footer.getByRole("link", { name: "Bukka home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("covers recovery routes and representative cross-feature integrations", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/definitely-not-a-real-route");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Browse menu" }).click();
    await expect(page).toHaveURL(/\/menu$/);

    await page.goto("/account/not-a-real-section");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Go home" }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/menu");
    const firstCard = page.locator("article").first();
    const mealName = await firstCard.getByRole("heading", { level: 2 }).innerText();
    await firstCard.getByRole("button", { name: new RegExp(`Save ${mealName} to wishlist`) }).click();
    await firstCard.getByRole("button", { name: new RegExp(`Add ${mealName} to cart`) }).click();
    await page.getByRole("link", { name: /Cart contains 1 item/ }).click();
    await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
    await page.getByRole("button", { name: "Proceed to Checkout" }).click();
    await expect(page).toHaveURL(/\/checkout$/);

    await page.goto("/account/wishlist");
    await expect(page.getByRole("heading", { name: "Wishlist" })).toBeVisible();
    await page.getByRole("link", { name: `View ${mealName}` }).click();
    await expect(page).toHaveURL(/\/menu\/[^/]+$/);

    await seedStorage(page, {
      [PROFILE_KEY]: PROFILE,
      [ADDRESSES_KEY]: [HOME_ADDRESS],
      [CART_KEY]: [CART_ITEM],
      [SETTINGS_KEY]: DEFAULT_SETTINGS,
    });
    await page.goto("/book-a-table");
    await expect(page.getByLabel("Full name")).toHaveValue(PROFILE.fullName);
    await expect(page.getByLabel("Email address")).toHaveValue(PROFILE.email);
    await page.goto("/checkout");
    await expect(page.getByLabel("Use a saved address")).toHaveValue(HOME_ADDRESS.addressId);
    await expect(page.getByLabel("Street address")).toHaveValue("1 Home Street, Flat 2");

    await page.goto("/account/settings");
    await page.getByRole("switch", { name: "Promotional emails" }).click();
    const storage = await page.evaluate(
      (keys) =>
        Object.fromEntries(
          keys.map((key) => [key, JSON.parse(window.localStorage.getItem(key))]),
        ),
      [PROFILE_KEY, ADDRESSES_KEY, CART_KEY, SETTINGS_KEY],
    );
    expect(storage[PROFILE_KEY]).toEqual(PROFILE);
    expect(storage[ADDRESSES_KEY]).toEqual([HOME_ADDRESS]);
    expect(storage[CART_KEY]).toEqual([CART_ITEM]);
    expect(storage[SETTINGS_KEY]).toMatchObject({
      ...DEFAULT_SETTINGS,
      promotionalEmails: true,
    });
  });
});

import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const BOOKINGS_KEY = "bukka_bookings";
const SETTINGS_KEY = "bukka_customer_settings";
const PROFILE_KEY = "bukka_customer_profile";
const CART_KEY = "bukka_cart";
const ORDERS_KEY = "bukka_orders";

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function isoOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

const PROFILE = {
  fullName: "Ada Lovelace",
  email: "ada@example.com",
  phone: "08012345678",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

const DEFAULT_SETTINGS = {
  orderUpdates: true,
  bookingUpdates: true,
  promotionalEmails: false,
  newsletterSubscription: false,
};

const CART_ITEM = {
  mealId: "meal-004",
  name: "Jollof Rice",
  unitPrice: 1800,
  image: "/images/jollof-rice.jpg",
  quantity: 1,
};

async function seedStorage(page, values) {
  await page.goto("/");
  await page.evaluate((storageValues) => {
    Object.entries(storageValues).forEach(([key, value]) => {
      if (value === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    });
  }, values);
  await page.reload();
}

async function fillCustomerDetails(page, values = PROFILE) {
  await page.getByLabel("Full name").fill(values.fullName);
  await page.getByLabel("Email address").fill(values.email);
  await page.getByLabel("Phone number").fill(values.phone);
}

async function fillVisitDetails(page, { date = dateOffset(2) } = {}) {
  await page.getByLabel("Reservation date").fill(date);
  await page.getByLabel("Requested time").selectOption("19:00");
  await page.getByLabel("Number of guests").selectOption("4");
  await page.getByLabel("Seating preference").selectOption("outdoor");
  await page.getByLabel("Occasion").selectOption("birthday");
  await page.getByLabel("Special requests").fill("Window seat if available");
}

async function submitReservation(page, { newsletter = false } = {}) {
  await fillCustomerDetails(page);
  await page.getByRole("button", { name: "Continue to your visit" }).click();
  await fillVisitDetails(page);
  const newsletterCheckbox = page.getByRole("checkbox", {
    name: /Subscribe me to Bukka's newsletter/,
  });
  if (newsletter) {
    await newsletterCheckbox.check();
  } else {
    await newsletterCheckbox.uncheck();
  }
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your reservation details" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Submit reservation request" }).dblclick();
}

function bookingFixture({ id, date, status, newsletterConsent = false, name = "Ada Lovelace" }) {
  return {
    bookingId: id,
    createdAt: isoOffset(-1),
    date,
    time: "19:00",
    guestCount: 4,
    customerName: name,
    email: "ada@example.com",
    phone: "08012345678",
    seatingPreference: "outdoor",
    occasion: "birthday",
    specialRequests: "Window seat if available",
    ...(newsletterConsent ? { newsletterConsent: true } : {}),
    status,
  };
}

test.describe("Phase 7B.5 reservations, bookings, and newsletter regression", () => {
  test("renders the reservation flow, validates each step, supports profile prefill, and preserves review edits", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, { [PROFILE_KEY]: PROFILE });
    await page.goto("/book-a-table");

    await expect(page.getByRole("heading", { name: "Book a table" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
    await expect(page.getByLabel("Full name")).toHaveValue(PROFILE.fullName);
    await expect(page.getByLabel("Email address")).toHaveValue(PROFILE.email);
    await expect(page.getByLabel("Phone number")).toHaveValue(PROFILE.phone);

    await page.getByLabel("Full name").fill("");
    await page.getByLabel("Email address").fill("invalid-email");
    await page.getByLabel("Phone number").fill("123");
    await page.getByRole("button", { name: "Continue to your visit" }).click();
    await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter a valid email address.", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Enter a valid Nigerian mobile number, such as 08012345678.", {
        exact: true,
      }),
    ).toBeVisible();

    await fillCustomerDetails(page);
    await page.getByRole("button", { name: "Continue to your visit" }).click();
    await expect(page.getByRole("heading", { name: "Your visit" })).toBeVisible();

    await page.getByLabel("Reservation date").fill(dateOffset(-1));
    await page.getByLabel("Requested time").selectOption("12:00");
    await page.getByRole("button", { name: "Continue to review" }).click();
    await expect(page.getByText("Choose today or a future date.", { exact: true })).toBeVisible();

    await fillVisitDetails(page);
    await expect(page.getByRole("checkbox", { name: /Subscribe me to Bukka's newsletter/ })).not.toBeChecked();
    await page.getByRole("button", { name: "Continue to review" }).click();
    await expect(
      page.getByRole("heading", { name: "Check your reservation details" }),
    ).toBeVisible();
    await expect(page.getByText("Outdoor", { exact: true })).toBeVisible();
    await expect(page.getByText("Birthday", { exact: true })).toBeVisible();
    await expect(page.getByText("Window seat if available", { exact: true })).toBeVisible();
    await expect(page.getByText("You did not opt into Bukka newsletter updates.", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Edit visit details" }).click();
    await expect(page.getByRole("heading", { name: "Your visit" })).toBeVisible();
    await page.getByRole("button", { name: "Back to details" }).click();
    await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
    await expect(page.getByLabel("Full name")).toHaveValue(PROFILE.fullName);
    await page.getByRole("button", { name: "Continue to your visit" }).click();
    await page.getByRole("button", { name: "Continue to review" }).click();
    await expect(
      page.getByRole("heading", { name: "Check your reservation details" }),
    ).toBeVisible();
  });

  test("submits a reservation without newsletter consent and persists confirmation independently of cart and orders", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [SETTINGS_KEY]: DEFAULT_SETTINGS,
      [CART_KEY]: [CART_ITEM],
      [ORDERS_KEY]: [],
    });
    await page.goto("/book-a-table");
    await submitReservation(page, { newsletter: false });

    await expect(
      page.getByRole("heading", { name: "Your reservation request has been received!" }),
    ).toBeVisible();
    const bookingId = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());
    expect(bookingId).toMatch(/^booking-\d+-[A-Z0-9]{8}$/);
    await expect(page.getByText(bookingId, { exact: true })).toBeVisible();
    await expect(page.getByText("Pending", { exact: true })).toBeVisible();

    const state = await page.evaluate(([bookingsKey, settingsKey, cartKey, ordersKey]) => ({
      bookings: JSON.parse(window.localStorage.getItem(bookingsKey) || "[]"),
      settings: JSON.parse(window.localStorage.getItem(settingsKey) || "{}"),
      cart: JSON.parse(window.localStorage.getItem(cartKey) || "[]"),
      orders: JSON.parse(window.localStorage.getItem(ordersKey) || "[]"),
    }), [BOOKINGS_KEY, SETTINGS_KEY, CART_KEY, ORDERS_KEY]);
    expect(state.bookings).toHaveLength(1);
    expect(state.bookings[0]).toMatchObject({
      bookingId,
      customerName: PROFILE.fullName,
      email: PROFILE.email,
      phone: PROFILE.phone,
      date: dateOffset(2),
      time: "19:00",
      guestCount: 4,
      seatingPreference: "outdoor",
      occasion: "birthday",
      specialRequests: "Window seat if available",
      newsletterConsent: false,
      status: "pending",
    });
    expect(state.settings.newsletterSubscription).toBe(false);
    expect(state.cart).toEqual([CART_ITEM]);
    expect(state.orders).toEqual([]);

    await page.reload();
    await expect(page.getByText(bookingId, { exact: true })).toBeVisible();
    await page.goto(`/reservation-confirmation/not-a-real-booking`);
    await expect(
      page.getByRole("heading", { name: "Reservation request not found" }),
    ).toBeVisible();
  });

  test("stores newsletter consent separately, updates the global preference, and preserves the booking when the preference changes", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [PROFILE_KEY]: PROFILE,
      [SETTINGS_KEY]: DEFAULT_SETTINGS,
    });
    await page.goto("/book-a-table");
    await expect(page.getByLabel("Full name")).toHaveValue(PROFILE.fullName);
    await page.getByRole("button", { name: "Continue to your visit" }).click();
    await expect(
      page.getByRole("checkbox", { name: /Subscribe me to Bukka's newsletter/ }),
    ).not.toBeChecked();
    await page.getByRole("button", { name: "Back to details" }).click();
    await submitReservation(page, { newsletter: true });
    const bookingId = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());

    const optedInState = await page.evaluate(([bookingsKey, settingsKey]) => ({
      bookings: JSON.parse(window.localStorage.getItem(bookingsKey) || "[]"),
      settings: JSON.parse(window.localStorage.getItem(settingsKey) || "{}"),
    }), [BOOKINGS_KEY, SETTINGS_KEY]);
    expect(optedInState.bookings[0]).toMatchObject({ bookingId, newsletterConsent: true });
    expect(optedInState.settings.newsletterSubscription).toBe(true);

    await page.goto("/account/settings");
    const newsletterSwitch = page.getByRole("switch", { name: "Newsletter subscription" });
    await expect(newsletterSwitch).toHaveAttribute("aria-checked", "true");
    await newsletterSwitch.click();
    await expect(page.getByRole("status")).toHaveText("Newsletter subscription preference updated.");
    await expect(newsletterSwitch).toHaveAttribute("aria-checked", "false");

    const finalState = await page.evaluate(([bookingsKey, settingsKey]) => ({
      bookings: JSON.parse(window.localStorage.getItem(bookingsKey) || "[]"),
      settings: JSON.parse(window.localStorage.getItem(settingsKey) || "{}"),
    }), [BOOKINGS_KEY, SETTINGS_KEY]);
    expect(finalState.settings.newsletterSubscription).toBe(false);
    expect(finalState.bookings).toHaveLength(1);
    expect(finalState.bookings[0]).toMatchObject({ bookingId, newsletterConsent: true });
  });

  test("shows empty bookings and supports timeframe/status filters, details, cancellation, persistence, and legacy consent", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/account/bookings");
    await expect(page.getByRole("heading", { name: "No bookings yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Book a table", exact: true })).toBeVisible();

    const upcomingId = "booking-upcoming";
    const todayId = "booking-today";
    const pastId = "booking-past";
    const legacyId = "booking-legacy";
    await seedStorage(page, {
      [BOOKINGS_KEY]: [
        bookingFixture({ id: upcomingId, date: dateOffset(2), status: "pending", newsletterConsent: true }),
        bookingFixture({ id: todayId, date: dateOffset(0), status: "confirmed", name: "Today Guest" }),
        bookingFixture({ id: pastId, date: dateOffset(-1), status: "cancelled", name: "Past Guest" }),
        bookingFixture({ id: legacyId, date: dateOffset(-3), status: "pending", name: "Legacy Guest" }),
      ],
    });
    await page.goto("/account/bookings");

    await expect(page.getByRole("heading", { name: "My Bookings" })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Upcoming/ })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText(upcomingId, { exact: true })).toBeVisible();
    await expect(page.getByText(todayId, { exact: true })).toHaveCount(0);

    await page.getByRole("tab", { name: /Today/ }).click();
    await expect(page.getByText(todayId, { exact: true })).toBeVisible();
    await expect(page.getByText(upcomingId, { exact: true })).toHaveCount(0);

    await page.getByRole("tab", { name: /Past/ }).click();
    await expect(page.getByText(pastId, { exact: true })).toBeVisible();
    await expect(page.getByText(legacyId, { exact: true })).toBeVisible();
    await page.getByLabel("Filter by status").selectOption("cancelled");
    await expect(page.getByText(pastId, { exact: true })).toBeVisible();
    await expect(page.getByText(legacyId, { exact: true })).toHaveCount(0);

    await page.getByLabel("Filter by status").selectOption("all");
    await page.getByRole("tab", { name: /Upcoming/ }).click();
    const upcomingCard = page.locator("article").filter({ hasText: upcomingId }).first();
    await upcomingCard.getByRole("link", { name: "View details" }).click();
    await expect(page).toHaveURL(new RegExp(`/account/bookings/${upcomingId}$`));
    await expect(page.getByRole("heading", { name: upcomingId })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Reservation details" })).toBeVisible();
    await page.getByRole("link", { name: "Back to bookings" }).click();

    const bookingCard = page.locator("article").filter({ hasText: upcomingId }).first();
    await bookingCard.getByRole("button", { name: "Cancel request" }).click();
    const cancelDialog = page.getByRole("dialog", { name: "Cancel this booking request?" });
    await expect(cancelDialog).toBeVisible();
    await cancelDialog.getByRole("button", { name: "Keep booking" }).click();
    await expect(cancelDialog).toBeHidden();
    await bookingCard.getByRole("button", { name: "Cancel request" }).click();
    await page.getByRole("dialog", { name: "Cancel this booking request?" }).getByRole("button", {
      name: "Cancel request",
    }).click();
    await expect(
      page.getByRole("tabpanel").getByText("Cancelled", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);

    const cancelledState = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) || "[]"), BOOKINGS_KEY);
    expect(cancelledState).toHaveLength(4);
    expect(cancelledState.find((booking) => booking.bookingId === upcomingId)).toMatchObject({
      status: "cancelled",
      newsletterConsent: true,
    });

    await page.reload();
    await expect(page.getByText(upcomingId, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("tabpanel").getByText("Cancelled", { exact: true }),
    ).toBeVisible();
    await page.goto(`/account/bookings/${legacyId}`);
    await expect(page.getByRole("heading", { name: legacyId })).toBeVisible();
    await expect(page.getByText("Legacy Guest", { exact: true })).toBeVisible();
    await page.goto("/account/bookings/not-a-real-booking");
    await expect(page.getByRole("heading", { name: "Booking not found" })).toBeVisible();
  });
});

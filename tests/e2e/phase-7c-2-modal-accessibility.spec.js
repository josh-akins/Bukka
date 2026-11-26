import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const ADDRESSES_KEY = "bukka_addresses";
const BOOKINGS_KEY = "bukka_bookings";
const SETTINGS_KEY = "bukka_customer_settings";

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

const PENDING_BOOKING = {
  bookingId: "booking-modal-accessibility",
  createdAt: "2026-01-01T10:00:00.000Z",
  date: "2099-12-31",
  time: "19:00",
  guestCount: 4,
  customerName: "Ada Lovelace",
  email: "ada@example.com",
  phone: "08012345678",
  seatingPreference: "outdoor",
  occasion: "birthday",
  specialRequests: "Window seat if available",
  status: "pending",
};

const SETTINGS = {
  orderUpdates: false,
  bookingUpdates: true,
  promotionalEmails: true,
  newsletterSubscription: false,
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

function addressCard(page) {
  return page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name: "Home", exact: true }) })
    .first();
}

test.describe("Phase 7C.2 modal accessibility", () => {
  test("focuses, traps, dismisses, and restores focus for the address form", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, { [ADDRESSES_KEY]: null });
    await page.goto("/account/addresses");

    const addAddressButton = page.getByRole("button", { name: "Add address" }).first();
    await addAddressButton.click();

    const dialog = page.getByRole("dialog", { name: "Add a new address" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Address label")).toBeFocused();

    await dialog.getByRole("button", { name: "Close address form" }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Save address" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Close address form" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(addAddressButton).toBeFocused();
  });

  test("keeps destructive address confirmation safe and restores the delete trigger", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await seedStorage(page, { [ADDRESSES_KEY]: [HOME_ADDRESS] });
    await page.goto("/account/addresses");

    const card = addressCard(page);
    const deleteButton = card.getByRole("button", { name: "Delete" });
    await deleteButton.click();

    const dialog = page.getByRole("dialog", { name: "Delete this address?" });
    await expect(dialog.getByRole("button", { name: "Keep address" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Delete address" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Keep address" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(deleteButton).toBeFocused();

    await deleteButton.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Delete this address?" })).toBeHidden();
    await expect(card).toBeVisible();

    const savedAddresses = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)), ADDRESSES_KEY);
    expect(savedAddresses).toEqual([HOME_ADDRESS]);
  });

  test("traps booking cancellation focus and does not cancel on Escape", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await seedStorage(page, { [BOOKINGS_KEY]: [PENDING_BOOKING] });
    await page.goto("/account/bookings");

    const card = page.locator("article").filter({ hasText: PENDING_BOOKING.bookingId }).first();
    const cancelButton = card.getByRole("button", { name: "Cancel request" });
    await cancelButton.click();

    const dialog = page.getByRole("dialog", { name: "Cancel this booking request?" });
    await expect(dialog.getByRole("button", { name: "Keep booking" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Cancel request" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Keep booking" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(cancelButton).toBeFocused();

    const savedBookings = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)), BOOKINGS_KEY);
    expect(savedBookings).toEqual([PENDING_BOOKING]);
  });

  test("traps settings reset focus and restores the reset trigger on Escape", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await seedStorage(page, { [SETTINGS_KEY]: SETTINGS });
    await page.goto("/account/settings");

    const resetButton = page.getByRole("button", { name: "Reset to defaults" });
    await resetButton.click();

    const dialog = page.getByRole("dialog", { name: "Reset preferences to defaults?" });
    await expect(dialog.getByRole("button", { name: "Keep preferences" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Reset to defaults" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Keep preferences" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(resetButton).toBeFocused();

    const savedSettings = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key)), SETTINGS_KEY);
    expect(savedSettings).toEqual(SETTINGS);
  });
});

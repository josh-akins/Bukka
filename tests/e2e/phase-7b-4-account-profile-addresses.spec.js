import { expect, test } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const PROFILE_KEY = "bukka_customer_profile";
const ADDRESSES_KEY = "bukka_addresses";
const CART_KEY = "bukka_cart";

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

const OFFICE_ADDRESS = {
  addressId: "address-office",
  label: "Office",
  recipientName: "Ada Work",
  phone: "08123456789",
  addressLine1: "2 Office Road",
  addressLine2: "Suite 4",
  city: "Victoria Island",
  state: "Lagos",
  landmark: "Main entrance",
  deliveryInstructions: "Call reception",
  isDefault: false,
  createdAt: "2026-01-02T10:00:00.000Z",
  updatedAt: "2026-01-02T10:00:00.000Z",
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

async function fillAddressForm(page, values, { defaultAddress = true } = {}) {
  const dialog = page.getByRole("dialog", { name: /address/i });
  await dialog.getByLabel("Address label").fill(values.label);
  await dialog.getByLabel("Recipient name").fill(values.recipientName);
  await dialog.getByLabel("Phone number").fill(values.phone);
  await dialog.getByLabel("State").selectOption({ label: values.state });
  await dialog.getByLabel("Street address").fill(values.addressLine1);
  await dialog.getByLabel("Additional address information").fill(values.addressLine2);
  await dialog.getByLabel("City or area").fill(values.city);
  await dialog.getByLabel("Landmark").fill(values.landmark);
  await dialog
    .getByLabel("Delivery instructions")
    .fill(values.deliveryInstructions);

  const defaultCheckbox = dialog.getByRole("checkbox", {
    name: "Set as default address",
  });
  if (defaultAddress) {
    await defaultCheckbox.check();
  } else {
    await defaultCheckbox.uncheck();
  }
}

function addressCard(page, label) {
  return page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name: label, exact: true }) })
    .first();
}

test.describe("Phase 7B.4 account, profile, and addresses regression", () => {
  test("redirects account routes, navigates account sections, and handles unknown account paths", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error));

    await page.goto("/account");
    await expect(page).toHaveURL(/\/account\/profile$/);
    await expect(page.getByRole("heading", { name: "Account dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeVisible();

    const accountNavigation = page.getByRole("navigation", {
      name: "Account navigation",
    });
    await accountNavigation.getByRole("link", { name: "Addresses" }).click();
    await expect(page).toHaveURL(/\/account\/addresses$/);
    await expect(
      page.getByRole("heading", { name: "Saved Addresses", exact: true }),
    ).toBeVisible();
    await accountNavigation.getByRole("link", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/account\/profile$/);
    await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeVisible();

    await page.goto("/account/unknown");
    await expect(page).toHaveURL(/\/account\/unknown$/);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("validates, saves, edits, and persists the local profile", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/account/profile");

    await expect(page.getByRole("heading", { name: "Set up your profile" })).toBeVisible();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your email address.", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your phone number.", { exact: true })).toBeVisible();

    await page.getByLabel("Full name").fill("Ada Lovelace");
    await page.getByLabel("Email address").fill("ada@example.com");
    await page.getByLabel("Phone number").fill("08012345678");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toHaveText("Profile updated successfully.");
    await expect(page.getByText("Ada Lovelace", { exact: true })).toBeVisible();
    await expect(page.getByText("ada@example.com", { exact: true })).toBeVisible();

    const savedProfile = await page.evaluate((key) => {
      return JSON.parse(window.localStorage.getItem(key));
    }, PROFILE_KEY);
    expect(savedProfile).toMatchObject({
      fullName: "Ada Lovelace",
      email: "ada@example.com",
      phone: "08012345678",
    });
    expect(savedProfile.updatedAt).toEqual(expect.any(String));

    await page.getByRole("button", { name: "Edit profile" }).click();
    await page.getByLabel("Full name").fill("Ada Byron Lovelace");
    await page.getByLabel("Email address").fill("invalid-email");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Enter a valid email address.", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Edit profile" })).toBeVisible();

    await page.getByLabel("Email address").fill("ada.byron@example.com");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toHaveText("Profile updated successfully.");
    await expect(page.getByText("Ada Byron Lovelace", { exact: true })).toBeVisible();

    await page.goto("/account/addresses");
    await expect(
      page.getByRole("heading", { name: "Saved Addresses", exact: true }),
    ).toBeVisible();
    await page.goto("/account/profile");
    await page.reload();
    await expect(page.getByText("Ada Byron Lovelace", { exact: true })).toBeVisible();
    await expect(page.getByText("ada.byron@example.com", { exact: true })).toBeVisible();
  });

  test("creates, validates, edits, defaults, deletes, and persists saved addresses", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/account/addresses");
    await expect(page.getByRole("heading", { name: "No saved addresses" })).toBeVisible();

    await page.getByRole("button", { name: "Add address" }).first().click();
    const dialog = page.getByRole("dialog", { name: /address/i });
    await expect(dialog.getByRole("heading", { name: "Add a new address" })).toBeVisible();
    await dialog.getByRole("button", { name: "Save address" }).click();
    await expect(dialog.getByText("Enter a label for this address.", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Enter the recipient's name.", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Enter a phone number.", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Select a state.", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Enter the street address.", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Enter the city or area.", { exact: true })).toBeVisible();

    await fillAddressForm(page, HOME_ADDRESS);
    await dialog.getByRole("button", { name: "Save address" }).click();
    await expect(page.getByRole("status")).toHaveText("Home address saved successfully.");
    const homeCard = addressCard(page, "Home");
    await expect(homeCard.getByText("Default", { exact: true })).toBeVisible();
    await expect(homeCard.getByText("1 Home Street", { exact: true })).toBeVisible();
    await expect(homeCard.getByText("Flat 2", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Add address" }).first().click();
    await fillAddressForm(page, OFFICE_ADDRESS, { defaultAddress: false });
    await page.getByRole("dialog", { name: /address/i }).getByRole("button", {
      name: "Save address",
    }).click();
    await expect(page.getByRole("status")).toHaveText("Office address saved successfully.");
    await expect(page.locator("article")).toHaveCount(2);
    await expect(addressCard(page, "Home").getByText("Default", { exact: true })).toBeVisible();
    await expect(addressCard(page, "Office").getByText("Default", { exact: true })).toHaveCount(0);

    await addressCard(page, "Office").getByRole("button", { name: "Set as default" }).click();
    await expect(page.getByRole("status")).toHaveText("Office is now your default address.");
    await expect(addressCard(page, "Office").getByText("Default", { exact: true })).toBeVisible();
    await expect(addressCard(page, "Home").getByText("Default", { exact: true })).toHaveCount(0);
    await expect(addressCard(page, "Home").getByRole("button", { name: "Set as default" })).toBeVisible();

    await addressCard(page, "Home").getByRole("button", { name: "Edit" }).click();
    const editDialog = page.getByRole("dialog", { name: /address/i });
    await expect(editDialog.getByRole("heading", { name: "Edit address" })).toBeVisible();
    await editDialog.getByLabel("Address label").fill("Apartment");
    await editDialog.getByLabel("Street address").fill("3 Updated Street");
    await editDialog.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toHaveText("Apartment address updated successfully.");
    await expect(addressCard(page, "Apartment").getByText("3 Updated Street", { exact: true })).toBeVisible();

    const officeCard = addressCard(page, "Office");
    await officeCard.getByRole("button", { name: "Delete" }).click();
    const deleteDialog = page.getByRole("dialog", { name: "Delete this address?" });
    await expect(deleteDialog).toBeVisible();
    await deleteDialog.getByRole("button", { name: "Keep address" }).click();
    await expect(deleteDialog).toBeHidden();
    await addressCard(page, "Office").getByRole("button", { name: "Delete" }).click();
    await page.getByRole("dialog", { name: "Delete this address?" }).getByRole("button", {
      name: "Delete address",
    }).click();
    await expect(page.getByRole("status")).toHaveText("Office address deleted.");
    await expect(page.locator("article")).toHaveCount(1);
    await expect(addressCard(page, "Apartment").getByText("Default", { exact: true })).toBeVisible();

    const storedAddresses = await page.evaluate((key) => {
      return JSON.parse(window.localStorage.getItem(key));
    }, ADDRESSES_KEY);
    expect(storedAddresses).toHaveLength(1);
    expect(storedAddresses[0]).toMatchObject({
      label: "Apartment",
      addressLine1: "3 Updated Street",
      isDefault: true,
    });

    await page.reload();
    await expect(addressCard(page, "Apartment").getByText("Default", { exact: true })).toBeVisible();
    await expect(page.getByText("3 Updated Street", { exact: true })).toBeVisible();
  });

  test("prefills checkout from the default address and switches to another saved address", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await seedStorage(page, {
      [ADDRESSES_KEY]: [HOME_ADDRESS, OFFICE_ADDRESS],
      [CART_KEY]: [CART_ITEM],
    });

    await page.goto("/checkout");
    await expect(page.getByRole("heading", { name: "Where should we deliver your meal?" })).toBeVisible();
    await expect(page.getByLabel("Use a saved address")).toHaveValue("address-home");
    await expect(page.getByLabel("Full name")).toHaveValue("Ada Lovelace");
    await expect(page.getByLabel("Phone number")).toHaveValue("08012345678");
    await expect(page.getByLabel("State")).toHaveValue("Lagos");
    await expect(page.getByLabel("City or area")).toHaveValue("Ikeja");
    await expect(page.getByLabel("Street address")).toHaveValue("1 Home Street, Flat 2");
    await expect(page.getByLabel("Landmark or delivery instructions")).toHaveValue(
      /Landmark: Near the gate/,
    );

    await page.getByLabel("Use a saved address").selectOption("address-office");
    await expect(page.getByLabel("Full name")).toHaveValue("Ada Work");
    await expect(page.getByLabel("Phone number")).toHaveValue("08123456789");
    await expect(page.getByLabel("City or area")).toHaveValue("Victoria Island");
    await expect(page.getByLabel("Street address")).toHaveValue("2 Office Road, Suite 4");
    await expect(page.getByLabel("Landmark or delivery instructions")).toHaveValue(
      /Landmark: Main entrance/,
    );

    await page.goto("/account/addresses");
    await expect(page.getByRole("heading", { name: "Saved Addresses" })).toBeVisible();
    await page.goto("/checkout");
    await expect(page.getByLabel("Use a saved address")).toHaveValue("address-home");
  });
});

import { expect, test } from "@playwright/test";

test("homepage loads without an application error", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const response = await page.goto("/");

  expect(response?.ok()).toBeTruthy();
  await expect(
    page.getByRole("heading", { name: "Welcome to Bukka" }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "Unexpected Application Error",
  );
  expect(pageErrors).toEqual([]);
});

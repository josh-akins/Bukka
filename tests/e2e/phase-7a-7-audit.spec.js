import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet-wide", width: 1024, height: 1024 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
  { name: "mobile-narrow", width: 360, height: 800 },
];

const ROUTES = [
  "/",
  "/menu",
  "/chefs-specials",
  "/about",
  "/faqs",
  "/contact",
  "/book-a-table",
  "/cart",
  "/account/profile",
  "/account/bookings",
  "/privacy-policy",
  "/terms-of-service",
  "/phase-7a-7-not-found",
];

const SCREENSHOT_ROUTES = new Map([
  ["/", "homepage"],
  ["/menu", "menu"],
  ["/book-a-table", "book-a-table"],
  ["/account/profile", "account-profile"],
]);

function screenshotName(route, viewport) {
  const routeName = SCREENSHOT_ROUTES.get(route);
  if (!routeName) {
    return null;
  }

  const includeRoute =
    route === "/" ||
    (routeName !== "homepage" &&
      ((viewport.width === 1440 && viewport.height === 900) ||
        (viewport.width === 390 && viewport.height === 844)));

  return includeRoute
    ? `${routeName}-${viewport.width}x${viewport.height}.png`
    : null;
}

async function captureScreenshot(page, testInfo, filename, fullPage = true) {
  const screenshotPath = testInfo.outputPath("screenshots", filename);
  await fs.mkdir(path.dirname(screenshotPath), { recursive: true });
  await page.screenshot({ path: screenshotPath, fullPage });
}

test.describe("Phase 7A.7 visual and responsive audit", () => {
  for (const viewport of VIEWPORTS) {
    test(`inspects routes at ${viewport.width}x${viewport.height}`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      for (const route of ROUTES) {
        const pageErrors = [];
        const handlePageError = (error) => pageErrors.push(error.message);
        page.on("pageerror", handlePageError);

        const response = await page.goto(route, {
          waitUntil: "domcontentloaded",
        });

        expect(response?.ok(), `${route} should load successfully`).toBeTruthy();
        await expect(page.locator("body")).toBeVisible();
        await expect(page.locator("body")).not.toContainText(
          "Unexpected Application Error",
        );

        const dimensions = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        expect(
          dimensions.scrollWidth,
          `${route} has page-level horizontal overflow at ${viewport.width}x${viewport.height}`,
        ).toBeLessThanOrEqual(dimensions.innerWidth + 1);
        expect(
          pageErrors,
          `${route} emitted uncaught browser errors`,
        ).toEqual([]);

        if (route === "/" && viewport.width < 1024) {
          await expect(
            page.getByRole("button", { name: "Open navigation menu" }),
          ).toBeVisible();
        }

        if (route === "/" && viewport.width >= 1024) {
          await expect(
            page.getByRole("navigation", { name: "Primary navigation" }),
          ).toBeVisible();
          await expect(
            page.getByRole("button", { name: "Open navigation menu" }),
          ).toBeHidden();
          await expect(page.getByText("Reviews", { exact: true })).toHaveCount(0);
        }

        const filename = screenshotName(route, viewport);
        if (filename) {
          await captureScreenshot(page, testInfo, filename);
        }

        page.off("pageerror", handlePageError);
      }
    });
  }

  test("checks mobile navigation and account dropdown", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const openMenuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await openMenuButton.click();

    const mobileNavigation = page.getByRole("navigation", {
      name: "Mobile primary navigation",
    });
    await expect(mobileNavigation).toBeVisible();
    await expect(
      mobileNavigation.getByRole("link", { name: "Home", exact: true }),
    ).toBeVisible();
    await expect(
      mobileNavigation.getByRole("link", { name: "Menu", exact: true }),
    ).toBeVisible();
    await expect(
      mobileNavigation.getByRole("link", {
        name: "Chef's Specials",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      mobileNavigation.getByRole("link", { name: "About Us", exact: true }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNavigation).toBeHidden();

    await openMenuButton.click();
    await mobileNavigation
      .getByRole("link", { name: "Chef's Specials", exact: true })
      .click();
    await expect(page).toHaveURL(/\/chefs-specials$/);

    await page.goto("/");
    const accountButton = page.getByRole("button", {
      name: "Open account menu",
    });
    await accountButton.click();
    await expect(
      page.getByRole("menu", { name: "Account menu" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu", { name: "Account menu" })).toBeHidden();
  });

  test("captures footer screenshots on desktop and mobile", async ({
    page,
  }, testInfo) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const footerPath = testInfo.outputPath(
        "screenshots",
        `footer-${viewport.width}x${viewport.height}.png`,
      );
      await fs.mkdir(path.dirname(footerPath), { recursive: true });
      await page.locator("footer").screenshot({ path: footerPath });
    }
  });
});

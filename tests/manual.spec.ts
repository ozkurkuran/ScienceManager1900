import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("manual has its own system tab and follows the chosen language", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/#/system/help");
  await expect(page.getByText("Oyun hakkında")).toBeVisible();
  await expect(page.getByText(/Ticari markalar/)).toBeVisible();
  await page.getByText("IBM Plex Sans · LICENSE").click();
  await expect(page.getByText(/Copyright 2019 IBM Corp/)).toBeVisible();
  await expect(page.getByTestId("user-manual")).toHaveCount(0);
  await page.locator('.tabs a[href="#/system/manual"]').click();
  const manual = page.getByTestId("user-manual");
  await expect(manual.getByText(/Ticari markalar/)).toBeVisible();
  await expect(page.locator('.sidenav a[href="#/system/manual"]')).toBeVisible();

  await page.goto("/#/system/settings");
  await page.getByRole("button", { name: "Deutsch" }).click();
  await page.goto("/#/system/manual");
  await expect(page.locator('.tabs a[href="#/system/manual"]')).toHaveText(
    "Handbuch",
  );
  await expect(manual.getByText(/Marken gehören/)).toBeVisible();
  await expect(manual.locator(".manual-section").first()).toBeVisible();
});

for (const width of [1360, 390]) {
  test(`top bar language list switches language ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/#/system/manual");
    const picker = page
      .locator(".lang-select select:visible")
      .first();
    await expect(picker.locator("option")).toHaveCount(7);
    await picker.selectOption("fr");
    await expect(page.locator(".lang-select:visible").first()).toContainText(
      "FR",
    );
    await expect(page.locator('.tabs a[href="#/system/manual"]')).toHaveText(
      "Manuel",
    );
    await picker.selectOption("tr");
    await expect(page.locator('.tabs a[href="#/system/manual"]')).toHaveText(
      "Kılavuz",
    );
  });
}

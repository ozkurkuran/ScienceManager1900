import { test, expect, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

/** Pixel art must only ever be shown at a whole-number scale of its art size. */
async function integerScale(page: Page) {
  const canvas = page.locator("canvas.pixel-canvas").first();
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  const art = await canvas.evaluate((c) => (c as HTMLCanvasElement).width);
  const scale = Math.round(box!.width) / art;
  expect(Number.isInteger(scale)).toBe(true);
  expect(scale).toBeGreaterThanOrEqual(1);
}

for (const width of [1360, 390])
  test("pixel lab and building scenes " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/new");
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Fizik", exact: true }).check();
    await page.getByRole("button", { name: "İleri" }).click();
    await page.getByRole("button", { name: "İleri" }).click();
    await page.getByRole("button", { name: "Kariyeri başlat" }).click();
    await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();

    await page.goto("/#/labs");
    await integerScale(page);
    await expect(page.locator(".legend-keys")).toContainText("Çevresel etki alanı · Manyetik alan");
    // Pins stay reachable by keyboard and are listed as text under the scene.
    const pin = page
      .locator(".pixel-overlay [role=button][aria-pressed]")
      .first();
    await pin.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".legend button[aria-pressed=true]")).toHaveCount(
      1,
    );

    await page.goto("/#/campus");
    await integerScale(page);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });

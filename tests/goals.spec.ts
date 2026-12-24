import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
for (const width of [375, 1360])
  test("career journal and advisor " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/#/new");
    const click = async (name: string) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Fizik", exact: true }).check();
    for (const n of ["İleri", "İleri", "Kariyeri başlat"]) await click(n);
    await page.locator(".coach-toggle").click();
    await page.locator(".goal-summary a").first().click();
    await expect(page.locator(".chapter")).toHaveCount(8);
    // The running chapter replaced the calendar of period tasks.
    await expect(page.locator(".ch-current")).toBeVisible();
    await expect(page.locator(".era-row")).toHaveCount(0);
    const chapter = (id: string) => page.locator('[data-goal="' + id + '"]');
    await chapter("grant").locator("summary").click();
    await chapter("grant").getByRole("link").click();
    await click("Başvur");
    await page.goto("/#/goals");
    await expect(chapter("grant").locator(".chip-success")).toBeVisible();
    await chapter("hire").locator("summary").click();
    await chapter("hire").getByRole("link").click();
    await click("İşe al");
    await page.goto("/#/goals");
    await expect(page.locator(".chapter .chip-success")).toHaveCount(2);
    await page.reload();
    await expect(page.locator(".chapter .chip-success")).toHaveCount(2);
    await expect(page.locator(".mentor")).toContainText("Dr. Bilge");
    await page.locator(".mentor a").click();
    await expect(page.locator(".goal-summary")).toContainText("2/8");
    await page.goto("/#/goals");
    await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
    await expect(page.locator(".mentor")).toContainText("Dr. Sage");
    await expect(
      page.getByRole("heading", { name: "Goals and achievements" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });

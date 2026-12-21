import { expect, test, type Page } from "@playwright/test";
import { chooseInterface } from "./interface-mode";

/** A free physics career in the Grafik interface. */
async function career(page: Page) {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++) await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".graphic").waitFor();
}

for (const width of [1440, 820, 390, 320])
  test("one button moves time; speeds wait behind the options · " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await career(page);
    const date = page.locator(".g-date");
    const before = await date.getAttribute("aria-label");
    await expect(page.getByRole("button", { name: "Hız ×4" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Devam et", exact: true })).toBeVisible();
    await page.locator("[data-continue]").click();
    await expect(date).not.toHaveAttribute("aria-label", before!);
    for (let n = 0; n < 3 && (await page.locator("dialog[open], #g-week-summary").count()); n++)
      await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Zaman seçenekleri" }).click();
    await expect(page.getByRole("button", { name: "Hız ×4" })).toBeVisible();
    const panel = (await page.locator(".time-menu-panel").boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Akıllı ilerle", exact: true }).click();
    const dialog = page.locator(".career-modal");
    // Regression: the note used to be dark ink on a dark background.
    const light = await dialog.evaluate((el) => {
      const sum = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3).reduce((a, b) => a + Number(b), 0);
      return sum(getComputedStyle(el).backgroundColor) - sum(getComputedStyle(el.querySelector("p")!).color);
    });
    expect(light).toBeGreaterThan(400);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Zaman seçenekleri" })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });

test("a career without topics offers scientists who open new ones", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await career(page);
  // Turning every proposal down leaves the discipline empty.
  await page.goto("/#/research/proposals");
  const decline = page.getByRole("button", { name: /^Reddet/ });
  while (await decline.count()) {
    const n = await decline.count();
    await decline.first().click();
    await expect(decline).toHaveCount(n - 1);
  }
  await page.goto("/#/");
  const step = page.locator('[data-next-step="unlock"]');
  await expect(step).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(step.getByText("Yeni konu aç")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await step.click();
  const dialog = page.locator(".career-modal");
  const cards = dialog.locator(".unlock-card");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText(/\d+ konu açılır/);
  await expect(cards.first()).toContainText("nakit ömrü");
  await cards.first().getByRole("button", { name: "İşe al ve dalı aç" }).click();
  await expect(page).toHaveURL(/#\/research\/proposals$/);
  await expect(page.locator('[data-next-step="start"]')).toBeVisible();
  await chooseInterface(page, "Metin");
  await expect(page.locator("[data-continue]").first()).toBeVisible();
});

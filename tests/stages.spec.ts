import { expect, test, type Page } from "@playwright/test";
import { chooseInterface } from "./interface-mode";

async function start(page: Page, mode: "Öğreticili oyun" | "Serbest oyun") {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: mode }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++) await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page).not.toHaveURL(/#\/new/);
}
const dock = (page: Page) => page.locator(".g-desk");

for (const width of [1440, 390])
  test("a tutorial career starts with few sections and can open all · " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await start(page, "Öğreticili oyun");
    await page.goto("/#/");
    await expect(dock(page)).toBeVisible();
    await expect(page.getByRole("link", { name: "Araştırma kurulu" })).toHaveCount(0);
    await expect(dock(page).locator('[data-slot="institute"]')).toHaveCount(0);
    // A page that is not in the menu still works when something leads to it.
    await page.goto("/#/devices/market");
    await expect(page.locator(".g-tabs").getByRole("link", { name: "Bilimsel aletler" })).toBeVisible();
    await page.goto("/#/");
    await dock(page).getByRole("button", { name: "Menü" }).click();
    await expect(page.getByText("Yeni bölümler 1 yayın sonra açılır.")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.reload();
    await expect(dock(page).locator('[data-slot="institute"]')).toHaveCount(0);
    await dock(page).getByRole("button", { name: "Menü" }).click();
    await page.getByRole("button", { name: "Tümünü şimdi aç" }).click();
    await expect(dock(page).locator('[data-slot="institute"]')).toBeVisible();
    await page.reload();
    await expect(dock(page).locator('[data-slot="institute"]')).toBeVisible();
  });

test("free play has every section from the start", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page, "Serbest oyun");
  await expect(dock(page).locator('[data-slot="institute"]')).toBeVisible();
  await expect(page.getByRole("link", { name: "Araştırma kurulu" })).toBeVisible();
});

test("the text menu follows the same stages and announces new ones once", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1360, height: 900 });
  await start(page, "Öğreticili oyun");
  await chooseInterface(page, "Metin");
  const nav = page.locator(".sidenav");
  await expect(nav.getByRole("link", { name: "Yayınlar" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Personel" })).toHaveCount(0);
  // A second researcher needs the staff pages, so they open before the first paper.
  await page.goto("/#/staff/hiring");
  await page.getByRole("button", { name: /^İşe al/ }).first().click();
  const notice = page.locator(".stage-notice");
  await expect(notice).toContainText("Yeni bölümler açıldı");
  await expect(nav.getByRole("link", { name: "Personel" })).toBeVisible();
  await notice.getByRole("button", { name: "Tamam" }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(nav.getByRole("link", { name: "Personel" })).toBeVisible();
  await expect(notice).toHaveCount(0);
});

for (const mode of ["Grafik", "Metin"] as const)
  test("the announcement is readable on a scrolled phone page · " + mode, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await start(page, "Öğreticili oyun");
    await chooseInterface(page, mode);
    await page.goto("/#/staff/hiring");
    await page.getByRole("button", { name: /İşe al/ }).first().click();
    const ok = page.locator(".stage-notice").getByRole("button", { name: "Tamam" });
    await expect(ok).toBeVisible();
    await page.goto("/#/");
    await page.mouse.wheel(0, 500);
    const heading = page.locator(".stage-notice strong");
    await expect(heading).toBeInViewport();
    // The fixed top bar must not cover it.
    await expect
      .poll(() =>
        heading.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + 5, r.y + r.height / 2));
        }),
      )
      .toBe(true);
    await ok.click();
    await expect(ok).toHaveCount(0);
  });

test("a section that opened stays open, and free play does not change a saved tutorial career", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page, "Öğreticili oyun");
  await page.goto("/#/");
  const institute = dock(page).locator('[data-slot="institute"]');
  await expect(institute).toHaveCount(0);
  const saved = await page.evaluate(() => localStorage.getItem("sm1900.stages")!);
  const [[key]] = Object.entries(JSON.parse(saved));
  // As left by a device that broke and was repaired before the first paper.
  await page.evaluate((k) => localStorage.setItem("sm1900.stages", JSON.stringify({ [k]: [1, 1] })), key);
  await page.reload();
  await expect(institute).toBeVisible();
  await expect(page.locator(".stage-notice")).toHaveCount(0);
  await start(page, "Serbest oyun");
  await expect(institute).toBeVisible();
  await expect(page.getByRole("link", { name: "Araştırma kurulu" })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("sm1900.stages")!)))).toEqual([key]);
});

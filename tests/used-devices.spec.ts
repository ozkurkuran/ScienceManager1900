import { test, expect, type Page } from "@playwright/test";

// World seed 1903 (physics) opens with two second-hand offers in the first season.
async function start(page: Page) {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByLabel("Dünya tohumu").fill("1903");
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: /Kariyeri başlat/ }).click();
  await expect(page).not.toHaveURL(/#\/new/);
  await page.goto("/#/devices/market");
}

test("text market lists second-hand offers and buys one", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  const used = page.locator(".market-used");
  await expect(used.getByRole("heading", { name: "İkinci el teklifleri" })).toBeVisible();
  const rows = used.locator(".market-offer");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText(/İkinci el · durum \d+\/100/);
  await expect(rows.first()).toContainText(/→/);
  await expect(page.locator(".market-badges").getByText("İkinci el").first()).toBeVisible();
  await rows.first().click();
  const dialog = page.getByRole("dialog", { name: "Alımı onayla" });
  await expect(dialog).toContainText("İkinci el");
  await dialog.getByRole("button", { name: "Onayla" }).click();
  await expect(rows).toHaveCount(1);
});

test("graphic market offers second-hand as a supplier source on desktop and phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await page.getByRole("button", { name: "Grafik", exact: true }).first().click();
  const market = page.locator(".gm-page");
  const card = market.locator(".gm-card", { hasText: "İkinci el" }).first();
  await card.click();
  await market.getByRole("tab", { name: /^Tedarikçiler/ }).click();
  const radio = market.getByRole("radio", { name: /İkinci el · durum \d+\/100/ });
  await radio.check();
  const footer = market.locator(".gm-buy");
  await expect(footer).toContainText("İkinci el");
  await footer.getByRole("button", { name: /^Satın al ·/ }).click();
  const confirmation = page.getByRole("dialog", { name: /alınsın mı\?$/ });
  await expect(confirmation).toContainText("garanti yok");
  await expect(confirmation.getByText("Nakit ömrü")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await market.innerText()).not.toMatch(/[âîûô%]/);

  await page.setViewportSize({ width: 390, height: 844 });
  await market.getByRole("button", { name: "Alım seçenekleri" }).click();
  const row = market.locator(".gm-purchase").getByRole("radio", { name: /İkinci el · durum/ });
  await row.check();
  await expect(market.locator(".gm-purchase .gm-source", { hasText: "İkinci el" })).toContainText(/→/);
  await market
    .locator(".gm-purchase-bar")
    .getByRole("button", { name: /^(Satın al|Yine de satın al)$/ })
    .click();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

import { test, expect } from "@playwright/test";

test("graphical market compares equipment and confirms a stock purchase", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/devices/market");
  await page
    .getByRole("button", { name: "Grafik", exact: true })
    .first()
    .click();
  const market = page.locator(".gm-page");
  const inventory = market.locator(".gm-shelf .gm-unit");
  await expect(inventory.first()).toBeVisible();
  const count = await inventory.count();
  await expect(
    market.getByRole("heading", { name: "Bilimsel aletler" }),
  ).toBeVisible();
  expect(await market.innerText()).not.toMatch(/[âîûô%]/);
  const overview = market.getByRole("tab", { name: "Özet" });
  await expect(overview).toHaveAttribute("aria-selected", "true");
  await overview.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    market.getByRole("tab", { name: /^Tedarikçiler/ }),
  ).toHaveAttribute("aria-selected", "true");
  await market.getByRole("tab", { name: "Karşılaştır", exact: true }).click();
  await expect(
    market.getByRole("table", { name: "Elindeki cihazlarla karşılaştır" }),
  ).toBeVisible();
  await expect(market.getByText("★").first()).toBeVisible();
  const comparison = market.locator(".compare");
  await comparison.locator(":scope > summary").click();
  await expect(comparison).toContainText("Alırsam");
  await expect(comparison).toContainText("Almazsam");
  await expect(comparison.locator(".compare-group").first()).toBeVisible();
  await expect(market.getByRole("tab", { name: /^Teknik · \d+\/100$/ })).toBeVisible();
  const footer = market.locator(".gm-buy");
  const dock = page.locator(".g-desk");
  expect(
    (await footer.boundingBox())!.y + (await footer.boundingBox())!.height,
  ).toBeLessThanOrEqual((await dock.boundingBox())!.y);
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight),
  ).toBeLessThanOrEqual(901);
  await expect(footer.locator(".gm-runway").first()).toHaveText(/\d+ → \d+ hf/);

  const buy = footer.getByRole("button", { name: /^Satın al ·/ });
  await buy.click();
  const confirmation = page.getByRole("dialog", { name: /alınsın mı\?$/ });
  await expect(
    confirmation.getByRole("button", { name: "Vazgeç" }),
  ).toBeFocused();
  await expect(confirmation.getByText("Nakit ömrü")).toBeVisible();
  await expect(confirmation.getByText("Boş yer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(confirmation).toHaveCount(0);
  await expect(inventory).toHaveCount(count);
  await buy.click();
  await confirmation
    .getByRole("button", { name: /^(Satın al|Yine de satın al)$/ })
    .click();
  await expect(inventory).toHaveCount(count + 1);

  await page.getByRole("button", { name: "Metin", exact: true }).click();
  await page.goto("/#/research/new");
  await page.locator(".compare > summary").click();
  await expect(page.locator(".compare")).toContainText(
    "Satın almadan en düşük",
  );
  await page.goto("/#/campus");
  await expect(page.getByText(/Mevcut bina →/)).toBeVisible();
});

test("mobile market moves between catalogue, device, purchase and inventory", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/devices/market");
  await page
    .getByRole("button", { name: "Grafik", exact: true })
    .first()
    .click();
  const market = page.locator(".gm-page");
  await market
    .getByRole("button", { name: "Bende olmayan", exact: true })
    .click();
  await expect(
    market.getByRole("button", { name: "Bende olmayan", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await market.getByRole("button", { name: "Temizle", exact: true }).click();
  const first = market.locator(".gm-card").first();
  const name = await first.locator("strong").textContent();
  await first.click();
  await expect(
    market.getByRole("heading", { name: name!, exact: true }),
  ).toBeVisible();
  await expect(
    market.getByRole("textbox", { name: "Cihaz veya marka" }),
  ).toBeHidden();
  await market.getByRole("button", { name: "Alım seçenekleri" }).click();
  await expect(
    market.getByRole("heading", { name: name + " · alım" }),
  ).toBeVisible();
  const prototype = market.getByRole("radio", { name: /Atölyede prototip/ });
  await prototype.check();
  await expect(prototype).toBeChecked();
  await expect(market.locator(".gm-purchase .gm-result")).toContainText("Nakit ömrü");
  await market
    .locator(".gm-purchase-bar")
    .getByRole("button", { name: /^(Sipariş ver|Yine de satın al)$/ })
    .click();
  await market.getByRole("button", { name: "Kataloğa dön" }).click();
  await market.getByRole("tab", { name: /^Cihazlarım/ }).click();
  await expect(market.locator(".gm-owned-page .gm-unit")).toHaveCount(3);
  await expect(
    market.getByRole("button", { name: /Kalibre et/ }).first(),
  ).toBeVisible();
  await expect(
    market.getByRole("link", { name: /Atölye ve bakım/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("market focuses the comparison on a selected medical topic", async ({
  page,
}) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Tıp", exact: true }).check();
  for (let n = 0; n < 2; n++)
    await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
  await page.goto("/#/devices/market");
  await page
    .getByRole("combobox", { name: "Araştırma konusu", exact: true })
    .selectOption({ label: "Kalp sinyalleri" });
  await page
    .locator(".market-tabs")
    .getByRole("button", { name: "Karşılaştır", exact: true })
    .click();
  const comparison = page.locator(".market-panel .compare");
  await comparison.locator(":scope > summary").click();
  await expect(comparison.locator(".compare-group")).toHaveCount(1);
  await expect(comparison).toContainText("Kalp sinyalleri");
  await expect(comparison).toContainText("Haftalık arıza riski");
  await page.goto("/#/devices/workshop");
  await expect(page.getByText(/Şimdi → Bakım sonrası/).first()).toBeVisible();
});

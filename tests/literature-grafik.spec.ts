import { test, expect, type Page } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

/** A Fizik career with one followed topic and some weeks of world papers, shown in Grafik. */
async function literature(page: Page) {
  await startInText(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.goto("/#/research/proposals");
  await page.getByRole("button", { name: /^Projeyi başlat$/ }).first().click();
  await expect(page).toHaveURL(/#\/research\/\d+$/);
  await page.locator("summary").filter({ hasText: "Araştırma kararları" }).click();
  await page.getByRole("button", { name: /Konuyu takip et/ }).first().click();
  await page.goto("/#/career");
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await page.getByLabel("Devir süresi").selectOption("10");
  const delegate = page.getByRole("button", { name: /Yönetimi devret · 10/ });
  for (let i = 0; i < 4; i++) await delegate.click();
  await expect(delegate).toBeEnabled();
  await chooseInterface(page, "Grafik");
  await page.goto("/#/literature");
  await page.locator(".g-lit").waitFor();
}

test("Grafik literature: three views, no side rail, hidden future news", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await literature(page);
  await expect(page.locator(".g-rail")).toHaveCount(0);
  await expect(page.locator(".g-tabs").getByRole("link", { name: /Yayınlar/ })).toHaveCount(1);
  const tabs = page.getByRole("tablist", { name: "Literatür görünümü" });
  await expect(tabs).toBeVisible();

  // 7.1 Topic board
  await expect(page.getByRole("heading", { name: /Takip ettiğim konular · 1/ })).toBeVisible();
  const dossier = page.locator(".g-lit-dossier").first();
  await expect(dossier.locator(".g-lit-priority")).toBeVisible();
  await expect(dossier.getByRole("img", { name: /Öncelik zaman çizgisi/ })).toBeVisible();
  await expect(dossier.getByRole("button", { name: "Takibi bırak" })).toBeVisible();
  const papers = page.locator(".g-lit-paper");
  expect(await papers.count()).toBeGreaterThan(0);
  await papers.last().click();
  await expect(papers.last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".g-lit-record h2")).toBeVisible();
  for (const tile of ["Hakem", "Atıf", "Hata grubu", "Kaynak"])
    await expect(page.locator(".g-lit-tiles dt", { hasText: tile })).toHaveCount(1);
  await page.getByRole("button", { name: /^Benimkiler · / }).click();
  await expect(page.getByRole("button", { name: /^Benimkiler · / })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

  // Arrow keys move between views.
  await tabs.getByRole("tab", { name: "Konu panosu" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "Dergi rehberi" })).toHaveAttribute("aria-selected", "true");
  await expect(tabs.getByRole("tab", { name: "Dergi rehberi" })).toBeFocused();

  // 7.2 Journal guide
  await expect(page.locator(".g-lit-journal")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: /Gönderime hazırlık/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

  // 7.3 Era: future news shows only "year · ?" and cannot be opened.
  await page.keyboard.press("ArrowRight");
  const future = page.locator(".g-lit-tag[data-future]");
  expect(await future.count()).toBeGreaterThan(10);
  await expect(future.first()).toBeDisabled();
  await expect(future.first()).toHaveText(/^\d{4} · \?$/);
  await expect(page.locator(".g-lit-news h3")).toContainText("Işıma");
  await page.getByRole("button", { name: "Kaynak bağlantılarını aç · 61" }).click();
  const drawer = page.getByRole("dialog", { name: /Ek kaynak bağlantıları · 61/ });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Kapat" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

  // Mobile: segmented control under the title, record opens as its own page.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Konular" }).click();
  await page.locator(".g-lit-paper").first().click();
  await expect(page.getByRole("button", { name: /Yayınlara dön/ })).toBeVisible();
  await page.getByRole("button", { name: /Yayınlara dön/ }).click();
  for (const name of ["Konular", "Dergiler", "Dönem"]) {
    await page.getByRole("tab", { name }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  expect(errors).toEqual([]);
});

test("Grafik literature: the setting reveals upcoming period news", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await literature(page);
  await page.goto("/#/system/settings");
  const toggle = page.getByRole("switch", { name: "Gelecek dönem haberlerini göster" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.goto("/#/literature");
  await page.getByRole("tab", { name: "Dönem ve tarih" }).click();
  const future = page.locator(".g-lit-tag[data-future]");
  expect(await future.count()).toBeGreaterThan(10);
  await expect(future.first()).toBeEnabled();
  await expect(future.first()).toHaveAttribute("title", /\S/);
  await future.last().click();
  await expect(page.locator(".g-lit-news .g-lit-kicker")).toContainText("Gelecek haberi · Kurgu");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Dönem" }).click();
  const upcoming = page.locator(".g-lit-vertical li[data-future] button");
  expect(await upcoming.count()).toBeGreaterThan(10);
  await upcoming.first().click();
  await expect(page.locator(".g-lit-news .g-lit-kicker")).toContainText("Gelecek haberi");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
});

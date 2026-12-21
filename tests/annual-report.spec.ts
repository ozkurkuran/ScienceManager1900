import { test, expect } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("Phase A: paper evidence history and annual science report work in Grafik and Metin", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 860 });

  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();

  // Advance through year 1900 into 1901 so we have both an archive year (1900) and current year (1901) + papers.
  await page.goto("/#/career");
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await page.getByLabel("Devir süresi").selectOption("52");
  const delegate = page.getByRole("button", { name: /Yönetimi devret · 52/ });
  await delegate.click();
  await expect(delegate).toBeEnabled();
  // Week 52 is 31 Dec 1900; advance one more week into 1901.
  await page.getByRole("button", { name: "Haftayı bitir" }).click();

  // Open Annual Science Report via Career link.
  await page.getByRole("link", { name: "Yıllık bilim raporu" }).first().click();
  await expect(page).toHaveURL(/#\/reports$/);
  await expect(page.getByRole("heading", { name: "Yıllık bilim raporu" })).toBeVisible();
  await expect(page.getByText("Finans uzlaştırması")).toBeVisible();
  await expect(page.getByText("Kapanış kasası").first()).toBeVisible();

  // Switch to archive year 1900: should be read-only inspection without previous-year comparison.
  await page.getByLabel("Rapor yılı").selectOption("1900");
  await expect(page.getByText("Arşiv yılı · Yalnız inceleme")).toBeVisible();
  await expect(page.getByText("Açılış kasası")).toBeVisible();

  // Open Grafik Literature and verify PaperRecord shows Evidence & Reputation History.
  await chooseInterface(page, "Grafik");
  await page.goto("/#/literature");
  await page.locator(".g-lit").waitFor();
  const papers = page.locator(".g-lit-paper");
  expect(await papers.count()).toBeGreaterThan(0);
  await papers.first().click();
  await expect(page.locator(".paper-history")).toBeVisible();
  await expect(page.locator(".paper-history").getByText("Yayın anındaki kanıt")).toBeVisible();
  await expect(page.locator(".paper-history").getByText("İtibar hareketi")).toBeVisible();

  expect(errors).toEqual([]);
});

import { test, expect } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("research index distinguishes topic links, career totals and bibliography", async ({
  page,
}) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
  await page.goto("/#/research");
  const open = page.getByRole("button", { name: "Araştırma dizini" });
  await open.first().click();
  const dialog = page.getByRole("dialog", { name: "Araştırma dizini" });
  const search = dialog.getByRole("searchbox");
  await search.fill("PHY-1900-1914-01");
  await dialog.locator("summary").first().click();
  await expect(dialog).toContainText("PHY01");
  await search.fill("");
  await dialog.getByLabel("Kayıt türü").selectOption("topic");
  await expect(dialog.getByRole("status")).toHaveText("1620 sonuç");
  await dialog.getByLabel("Kayıt türü").selectOption("source");
  await expect(dialog.getByRole("status")).toHaveText("4701 sonuç");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await chooseInterface(page, "Grafik");
  await page.goto("/#/literature");
  await page.getByRole("tab", { name: "Dönem ve tarih" }).click();
  await page.setViewportSize({ width: 390, height: 820 });
  await page.getByRole("tab", { name: "Dönem", exact: true }).waitFor();
  await open.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("combobox", { name: "Alan" }).selectOption("AWD");
  await expect(dialog.getByRole("status")).toHaveText("18 sonuç");
  expect(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
});

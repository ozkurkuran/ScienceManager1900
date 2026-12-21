import { test, expect } from "@playwright/test";

test("knowledge screen and research detail render new paper tools", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
  // Let rivals publish so knowledge records appear.
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Zaman seçenekleri" }).first().click();
    await page.getByRole("button", { name: /^Akıllı ilerle/ }).first().click();
    await page.getByRole("button", { name: "Önemli bir olaya kadar" }).click();
    await expect(page.getByText("Hafta hesaplanıyor…")).toHaveCount(0);
  }
  await page.goto("/#/knowledge");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

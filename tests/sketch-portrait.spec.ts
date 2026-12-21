import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 1200, height: 850 } });
test("a hired historical scientist shows an archive card, not a portrait, in graphics mode", async ({ page }) => {
  await page.goto("/#/new");
  await page.locator(".mode-prompt button").nth(1).click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++) await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".observatory").waitFor();
  await page.goto("/#/staff");
  await page.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  await page.getByRole("button", { name: "İşe al · Albert Einstein" }).click();
  await page.getByRole("tab", { name: /Kadro/ }).click();
  // Rule 9: real scientists get the archive card (initials) instead of any drawn portrait.
  const card = page.locator('.g-staff-cards .g-archive-face[data-name="Albert Einstein"]');
  await expect(card).toBeVisible();
  await expect(card.locator(".g-medallion")).toHaveText("AE");
  await expect(page.locator(".g-staff-cards .sketch-portrait")).toHaveCount(0);
  await page.locator(".g-staff-cards").screenshot({ path: process.env.SKETCH_SHOT ?? "test-results/roster.png" });
});
test("the lab scene roster shows a monogram and the text-mode staff table keeps the sketch", async ({ page }) => {
  await page.goto("/#/new");
  await page.locator(".mode-prompt button").nth(1).click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++) await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".observatory").waitFor();
  await page.goto("/#/staff");
  await page.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  await page.getByRole("button", { name: "İşe al · Albert Einstein" }).click();
  // Since v1.40.0 the Grafik home shows the 3D diorama; the crew roster lives on the lab page.
  await page.goto("/#/labs");
  await expect(page.locator(".lab-roster .g-medallion-small").filter({ hasText: "AE" })).toBeVisible();
  await expect(page.locator(".lab-roster .sketch-small")).toHaveCount(0);
  await page.keyboard.press("Alt+g");
  await page.goto("/#/staff");
  await expect(page.locator('table .sketch-small img[alt="Albert Einstein"]')).toBeVisible();
});

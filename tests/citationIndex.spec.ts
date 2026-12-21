import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("follow citations in the library and return on desktop and mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await page.getByLabel("Devir süresi").selectOption("10");
  const delegate = page.getByRole("button", { name: /Yönetimi devret · 10/ });
  for (let i = 0; i < 16; i++) await delegate.click();
  await expect(delegate).toBeEnabled();
  await page.goto("/#/literature");
  await page.getByRole("button", { name: "En çok atıf alanlar" }).click();
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 390)
      await page.locator("details.paper-story > summary").first().click();
    const summary = page
      .locator("summary")
      .filter({ hasText: "Atıf dizini" })
      .first();
    await summary.click();
    const trail = summary.locator("..");
    const title = trail.locator("strong").first();
    const start = await title.innerText();
    await trail.locator("section button").first().click();
    await expect(title).not.toHaveText(start);
    await trail.getByRole("button", { name: "Önceki yayına dön" }).click();
    await expect(title).toHaveText(start);
    expect(
      await trail.evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

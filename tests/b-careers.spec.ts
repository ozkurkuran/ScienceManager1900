import { test, expect } from "@playwright/test";

test("B1–B7 Career Map, multi-field share plan, identity, and maintenance UI (TR/EN, 1360px & 375px)", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Desktop 1360px · Turkish
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();

  await page.goto("/#/career");
  await page.getByRole("link", { name: "Kurum ve yön" }).click();
  await expect(
    page.getByText("Bilimsel kariyer haritası, kimlik ve bakım"),
  ).toBeVisible();
  await expect(
    page.getByText("22 dal kariyer haritası ve geçiş rehberi"),
  ).toBeVisible();

  // Save target discipline intent (Nanoteknoloji)
  await page.getByRole("button", { name: "Hedef dal niyeti olarak kaydet" }).click();
  await expect(page.getByText(/Hedef niyeti:/)).toBeVisible();

  // Open delegation card and toggle multi-field share plan
  await page.getByRole("link", { name: "Genel bakış", exact: true }).click();
  await page.locator(".campaign-details summary").click();
  await page
    .getByRole("checkbox", { name: /Çoklu dal araştırma payı planı/ })
    .check();
  await expect(page.getByLabel("Pay 1")).toBeVisible();

  // Switch to English and check mobile 375px viewport
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#/system/settings");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.goto("/#/career");
  await page.getByRole("link", { name: "Institute and direction" }).click();
  await expect(
    page.getByText("Scientific career map, identity and maintenance"),
  ).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(4);
  expect(errors).toEqual([]);
});

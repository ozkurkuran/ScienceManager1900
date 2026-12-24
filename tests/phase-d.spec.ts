import { test, expect } from "@playwright/test";

test("Phase D: create research group, toggle permissions, queue shared device, and close group", async ({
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

  await page.goto("/#/career");
  await page.getByRole("link", { name: "Kurum ve yön" }).click();
  await expect(
    page.getByText("Kurumsal gelişim ve araştırma grupları"),
  ).toBeVisible();

  // Open a new research group (starts in advisory-only mode).
  await page.getByText("+ Yeni araştırma grubu aç").click();
  await page.getByRole("button", { name: "Grubu oluştur" }).click();
  await expect(page.getByText("#G1", { exact: true })).toBeVisible();
  await expect(page.getByText("Yalnız öner", { exact: true })).toBeVisible();

  // Enable permitted execution and queue for device #1.
  await page.getByRole("button", { name: "İzin verilenleri uygula" }).click();
  await expect(page.getByText("İzin verilenleri uygula", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Cihaz sırasına gir/ }).click();
  await expect(page.getByText("Ortak cihaz sırası")).toBeVisible();

  // Close group via preview.
  await page.getByText("Grubu kapatma / birleştirme önizlemesi").click();
  await page.getByRole("button", { name: "Grubu kapat #G1" }).click();
  await expect(page.getByText("#G1", { exact: true })).toHaveCount(0);

  expect(errors).toEqual([]);
});

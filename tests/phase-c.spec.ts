import { test, expect } from "@playwright/test";

test("Phase C: advisory-only group policy in Career shows rationale and diverges between policies", async ({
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
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await expect(
    page.getByText("Grup politikası · Yalnız öneri"),
  ).toBeVisible();
  await expect(page.getByText("Dünyayı değiştirmez")).toBeVisible();

  // Switch between verification and fast_publish policies.
  const advisory = page.getByRole("region", {
    name: "Grup politikası · Yalnız öneri",
  });
  await advisory.getByLabel("Politika").selectOption("fast_publish");
  await expect(advisory.getByText(/12 haftalık gider payını koruyarak/)).toBeVisible();
  await advisory.getByLabel("Politika").selectOption("verification");

  expect(errors).toEqual([]);
});

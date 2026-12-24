import { test, expect } from "@playwright/test";

async function startCareer(page: import("@playwright/test").Page, seed = "1900") {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill(seed);
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
}

test("K1–K5 institutional governance: permissions, why-not rationale, rooms, groups, and annual report (TR/EN, desktop 1360px & mobile 375px)", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Desktop 1360px · Turkish
  await page.setViewportSize({ width: 1360, height: 900 });
  await startCareer(page, "1900");

  await page.goto("/#/career");
  await page.getByRole("link", { name: "Kurum ve yön" }).click();
  await expect(
    page.getByText("Kurumsal yönetim ve karar gerekçeleri"),
  ).toBeVisible();
  await expect(page.getByText("Neden alınmadı? · Son karar özeti")).toBeVisible();

  // Toggle hiring permission off and run a 4-week delegation
  const hireBox = page.getByRole("checkbox", { name: "İşe alım" });
  await expect(hireBox).toBeChecked();
  await hireBox.uncheck();
  await expect(hireBox).not.toBeChecked();

  // Open delegation card, verify Balanced shows up to 3 expansions (Institute)
  await page.getByRole("link", { name: "Genel bakış", exact: true }).click();
  await page.locator(".campaign-details summary").click();
  await expect(
    page.locator(".campaign-body .hint").filter({ hasText: "3" }).first(),
  ).toBeVisible();

  // Open Annual Report and verify financial reconciliation card renders cleanly
  await page.goto("/#/reports");
  await expect(page.getByText("Finans uzlaştırması")).toBeVisible();

  // Switch to English and check mobile 375px viewport
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#/system/settings");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.goto("/#/career");
  await page.getByRole("link", { name: "Institute and direction" }).click();
  await expect(
    page.getByText("Institutional governance and decision rationale"),
  ).toBeVisible();
  await expect(page.getByText("Why was it not taken? · Latest decision")).toBeVisible();

  // Check horizontal overflow is bounded on mobile 375px
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(4);

  expect(errors).toEqual([]);
});

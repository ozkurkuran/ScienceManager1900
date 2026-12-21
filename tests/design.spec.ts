import { test, expect, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

async function fresh(p: Page) {
  await p.goto("/#/new");
  await p.getByRole("radio", { name: "Serbest oyun" }).check();
  await p.getByRole("radio", { name: "Fizik", exact: true }).check();
  await p.getByRole("button", { name: "İleri" }).click();
  await p.getByRole("button", { name: "İleri" }).click();
  await p.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(p.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
}

const noOverflow = async (p: Page, width: number) =>
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);

for (const width of [1360, 390])
  test("design screens: opening menu, dates, inbox tabs, plan and actual " + width, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await fresh(page);

    // Institute and personal reputation side by side.
    await expect(page.getByText("sen 0").first()).toBeVisible();
    await page.getByRole("button", { name: "Zaman seçenekleri" }).first().click();
    // Phones offer no ×4 or ×16 speed (brief §4).
    await expect(page.getByRole("button", { name: "Hız ×4" })).toHaveCount(
      width < 600 ? 0 : 1,
    );
    await expect(page.getByRole("button", { name: "Hız ×16" })).toHaveCount(
      width < 600 ? 0 : 1,
    );
    await expect(
      page.getByRole("heading", { name: "Yaklaşan son tarihler" }),
    ).toBeVisible();

    await page.goto("/#/start");
    await expect(page.getByRole("navigation", { name: "Ana menü" })).toBeVisible();
    await noOverflow(page, width);
    await page.getByRole("link", { name: /Devam et/ }).click();
    await expect(page.getByRole("heading", { name: "Yaklaşan son tarihler" })).toBeVisible();

    await page.goto("/#/inbox");
    for (const tab of ["Karar", "Araştırma", "Fon ve para", "Rakip ve dergi", "Kurum", "Dünya"])
      await expect(page.getByRole("button", { name: new RegExp("^" + tab + " \\d+$") })).toBeVisible();
    await page.getByRole("button", { name: /^Dünya \d+$/ }).click();
    await expect(page.getByRole("button", { name: /^Dünya \d+$/ })).toHaveAttribute("aria-pressed", "true");
    await noOverflow(page, width);

    await page.goto("/#/finance");
    await expect(page.getByRole("heading", { name: "Plan ve gerçekleşen" })).toBeVisible();
    await page.getByRole("button", { name: "Yıl", exact: true }).click();
    await expect(page.getByRole("button", { name: "Yıl", exact: true })).toHaveAttribute("aria-pressed", "true");
    await noOverflow(page, width);
    expect(errors).toEqual([]);
  });

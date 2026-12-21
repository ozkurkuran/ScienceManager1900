import { test, expect } from "@playwright/test";

async function graphicCareer(page: import("@playwright/test").Page) {
  await page.goto("/#/new");
  await page.locator(".mode-prompt").getByRole("button", { name: "Grafik" }).click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++) await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".graphic").waitFor();
}

test("grouped dock opens the institute drawer and speeds are buttons", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await graphicCareer(page);
  const desk = page.getByRole("navigation", { name: "Çalışma masası" });
  const speed = page.getByRole("button", { name: "Hız ×4" });
  await speed.click();
  await expect(speed).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Duraklat" }).first().click();
  const institute = desk.locator('[data-slot="institute"] > button');
  await institute.click();
  await expect(institute).toHaveAttribute("aria-expanded", "true");
  const drawer = desk.locator("#graphic-drawer-institute");
  await expect(drawer.getByRole("link")).toHaveCount(6);
  await expect(drawer.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(institute).toBeFocused();
  await institute.click();
  await drawer.getByRole("link", { name: "Personel" }).click();
  await expect(page).toHaveURL(/#\/staff$/);
  await expect(institute).toHaveAttribute("data-current", "true");
});

test("desk boards replace the paper screens in graphics mode", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await graphicCareer(page);
  await page.goto("/#/research/proposals");
  await page.getByRole("button", { name: "Projeyi başlat" }).first().click();
  for (let n = 0; n < 3; n++) {
    await page.goto("/#/");
    await page.getByRole("button", { name: "Haftayı bitir", exact: true }).first().click();
  }

  await page.goto("/#/inbox");
  const board = page.locator('.g-board[data-desk="inbox"]');
  await expect(board.locator(".inbox-filters .g-pile").first()).toBeVisible();
  const letter = board.locator(".g-letter");
  const first = await letter.locator("h2").textContent();
  await page.keyboard.press("j");
  await expect(letter.locator("h2")).not.toHaveText(first!);
  await page.keyboard.press("k");
  await expect(letter.locator("h2")).toHaveText(first!);

  await page.goto("/#/research");
  const research = page.locator('.g-board[data-desk="research"]');
  for (const name of ["Deney masası · aktif", "Hakem rafı", "Yayın arşivi · yayımlanan"])
    await expect(research.getByRole("heading", { name: new RegExp(name) })).toBeVisible();
  await expect(research.locator(".g-experiment")).toHaveCount(1);
  await expect(research.getByRole("link", { name: "Tümünü aç" })).toHaveAttribute("href", "#/research/proposals");
  const bench = research.locator(".g-experiment");
  await expect(bench.locator(".g-open-cta")).toHaveText("Deneyi aç →");
  const cta = (await bench.locator(".g-open-cta").boundingBox())!;
  await page.mouse.click(cta.x + cta.width / 2, cta.y + cta.height / 2);
  await expect(page).toHaveURL(/#\/research\/\d+$/);

  await page.goto("/#/staff");
  const staff = page.locator('.g-board[data-desk="staff"]');
  await expect(staff.locator(".g-staff-card")).toHaveCount(1);
  await staff.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  await expect(staff.getByRole("heading", { name: "Tarihsel profiller" })).toBeVisible();
  const chosen = staff.locator(".g-archive-file h3");
  const at = await chosen.textContent();
  await staff.locator(".g-archive-card").nth(1).click();
  await expect(chosen).not.toHaveText(at!);
  await staff.getByRole("tab", { name: /Başvurular/ }).click();
  await expect(staff.locator(".g-applicant").first().getByRole("button", { name: "İşe al" })).toBeVisible();

  await page.goto("/#/finance");
  const finance = page.locator('.g-board[data-desk="finance"]');
  await expect(finance.locator(".g-course rect").first()).toBeVisible();
  await expect(finance.locator(".g-course-plan")).toHaveCount(1);
  await expect(page.locator(".g-tabs").getByRole("link", { name: "Finans ve bütçe" })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});

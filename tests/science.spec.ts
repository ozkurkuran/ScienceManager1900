import { test, expect, type Page } from "@playwright/test";

const newCareer = async (page: Page, field = "Fizik") => {
  await page.goto("/#/new");
  await expect(page.getByRole("button", { name: "İleri" })).toBeDisabled();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: field, exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
};

test("single discipline, desk analysis, persistence, classic restoration", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1360, height: 900 });
  await newCareer(page, "Matematik");
  await page.goto("/#/research/new");
  const select = page.locator("#new-q");
  const options = await select.locator("option").allTextContents();
  expect(options.every((o) => o.includes("Matematik"))).toBeTruthy();
  const math = options.find((x) => x.includes("Olasılık modeli"))!;
  await select.selectOption({ label: math });
  await expect(page.getByText("Cihaz gerekmez").first()).toBeVisible();
  await expect(page.getByText(/İlk analiz sonucu için yaklaşık \d+ hafta/)).toBeVisible();
  await page.getByRole("button", { name: "Projeyi başlat" }).click();
  await expect(page).toHaveURL(/#\/research\/\d+/);
  await page.getByRole("button", { name: "Haftayı bitir" }).click();
  await expect(page.locator(".week-report")).toContainText(/birikmiş emek|yeni analiz sonucu çıktı/i);
  await page.reload();
  await expect(page.getByText(/Olasılık modeli/).first()).toBeVisible();
  await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
  await expect(page.getByText(/Probability model/).first()).toBeVisible();
  await page.goto("/#/system");
  await page.getByRole("button", { name: "New career" }).click();
  await page.getByRole("radio", { name: "Free play" }).check();
  await page.locator(".career-scenario summary").click();
  await page.getByRole("radio", { name: "Classic demo" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Start career" }).click();
  await page.goto("/#/research/new");
  await expect(page.locator("#new-q option").first()).toContainText(
    "Lumenite · Radiance",
  );
  expect(errors).toEqual([]);
});

test("delegate ten weeks, reload and undo", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await newCareer(page);
  // Closed by default; whole-career delegation is covered by the engine tests.
  await expect(page.getByLabel("Devir süresi")).toBeHidden();
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  const invest = page.getByLabel(/en fazla bir cihaz alımına izin ver/);
  await expect(invest).not.toBeChecked();
  await invest.check();
  await page.getByLabel("Devir süresi").selectOption("10");
  await page.getByRole("button", { name: /Yönetimi devret · 10/ }).click();
  const later = page.getByText(/12 Mart 1900/).first();
  await expect(later).toBeVisible({ timeout: 30000 });
  await page.reload();
  await expect(later).toBeVisible({ timeout: 20000 });
  await page.goto("/#/system");
  await page.getByRole("button", { name: "Önceki kayda dön" }).click();
  await page.goto("/#/");
  await expect(page.getByText(/12 Mart 1900/)).toHaveCount(0, {
    timeout: 20000,
  });
});

test("recurring investment needs a separate long-delegation permission", async ({ page }) => {
  await newCareer(page);
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  const span = page.getByLabel("Devir süresi");
  const once = page.getByLabel(/en fazla bir cihaz alımına izin ver/);
  const repeat = page.getByLabel(/en az 52 hafta arayla/);
  await expect(repeat).toBeHidden();
  await span.selectOption("104");
  await expect(repeat).not.toBeChecked();
  await once.check();
  await repeat.check();
  await expect(once).not.toBeChecked();
  await span.selectOption("10");
  await expect(repeat).toBeHidden();
  await span.selectOption("104");
  await expect(repeat).not.toBeChecked();
  await repeat.check();
  await page.getByRole("button", { name: /Yönetimi devret · 104/ }).click();
  await expect(page.getByText(/30 Aralık 1901/).first()).toBeVisible({ timeout: 30000 });
});

test("new research on a started topic explains what to do instead of setup blockers", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await newCareer(page, "Matematik");
  await page.goto("/#/research/new");
  await page.getByRole("button", { name: "Projeyi başlat" }).click();
  await expect(page).toHaveURL(/#\/research\/\d+/);
  const q = page.url().match(/research\/(\d+)/)![1];
  for (const mode of ["Metin", "Grafik"]) {
    await page.goto("/#/research/new/" + q);
    const toggle = page.getByRole("button", { name: mode, exact: true }).first();
    if (await toggle.isVisible()) await toggle.click();
    await expect(page.locator("#new-q optgroup[label='Başlatıldı'] option")).toHaveCount(1);
    const guide = page.locator("[data-started-topic]");
    await expect(guide).toContainText("Bu konuda projen zaten var.");
    await expect(guide.getByRole("link", { name: /Projeye git/ })).toHaveAttribute("href", "#/research/" + q);
    await expect(page.getByRole("button", { name: "Projeyi başlat" })).toHaveCount(0);
    await expect(page.getByText("Karşılaştırmalı yöntem gelişmiş")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("the next-step button leads to new research, then advances time in one click", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await newCareer(page, "Matematik");
  for (const mode of ["Metin", "Grafik"]) {
    const toggle = page.getByRole("button", { name: mode, exact: true }).first();
    if (await toggle.isVisible()) await toggle.click();
    const date = page.locator(mode === "Metin" ? ".clock-date" : ".g-date").first();
    const next = page.locator("[data-next-step]").first();
    if (mode === "Metin") {
      await expect(next).toHaveAttribute("data-next-step", "start");
      await next.click();
      await expect(page).toHaveURL(/#\/research\/new\/\d+$/);
      await page.getByRole("button", { name: "Projeyi başlat" }).click();
      await expect(page).toHaveURL(/#\/research\/\d+/);
    }
    await expect(next).toHaveAttribute("data-next-step", /ready|reading|event/);
    const before = await date.textContent();
    await next.click();
    await expect(date).not.toHaveText(before!);
  }
  expect(errors).toEqual([]);
});

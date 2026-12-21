import { test, expect } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
test("research planning, revision, further collection and finance", async ({
  page,
}) => {
  await page.goto("/#/research/proposals");
  const click = (name: RegExp) =>
    page.getByRole("button", { name }).first().click();
  await expect(page.locator(".proposal").first()).toContainText(/İlk ölçüm için yaklaşık \d+ hafta/);
  await click(/Projeyi başlat/);
  await expect(page.getByText(/İlk tahmin/)).toBeVisible();
  // The guide repeats the project's next-result estimate on purpose; check both.
  const guide = page.getByRole("complementary", { name: "Oyun rehberi" });
  const timing = page.getByText("Mevcut ekiple kalan tahmini süre").locator("..");
  await expect(guide.getByText(/İlk ölçüm için yaklaşık \d+ hafta/)).toBeVisible();
  await expect(timing.getByText(/İlk ölçüm için yaklaşık \d+ hafta/)).toBeVisible();
  const detail = page.url();
  const next = async () => {
    const clock = page.locator(".clock-date").first();
    const date = await clock.innerText();
    await click(/Haftayı bitir/);
    await expect(clock).not.toHaveText(date);
  };
  await next();
  await expect(page.locator(".week-report")).toContainText("3 yeni ölçüm alındı");
  await expect(guide.getByText(/Sıradaki ölçüm için yaklaşık \d+ hafta/)).toBeVisible();
  await expect(timing.getByText(/Sıradaki ölçüm için yaklaşık \d+ hafta/)).toBeVisible();
  await chooseInterface(page, "Grafik");
  await page.goto(detail);
  await expect(page.locator(".graphic .week-report")).toHaveCount(0);
  await page.locator(".g-week-button").click();
  await expect(page.locator("#g-week-summary")).toContainText("3 yeni ölçüm alındı");
  await chooseInterface(page, "Metin");
  await page.goto(detail);
  const nova = page.getByRole("article", { name: "Nova Acta" });
  const annales = page.getByRole("article", { name: "Annales Polaris" });
  await expect(nova.getByText("Düşük etki")).toBeVisible();
  await expect(nova.getByText("+1", { exact: true })).toBeVisible();
  await expect(annales.getByText("Yüksek etki")).toBeVisible();
  await expect(annales.getByText("+3", { exact: true })).toBeVisible();
  await expect(annales.getByText("Eksik ölçüm 1", { exact: true })).toBeVisible();
  await expect(annales.getByText("Güçlü kanıt gerekiyor")).toBeVisible();
  await click(/Annales Polaris/);
  for (let i = 0; i < 5; i++) await next();
  await page.goto(detail);
  const report = page.getByRole("region", { name: "Hakem raporu ve talepleri" });
  await expect(report.getByText(/1 ölçüm eksik/)).toBeVisible();
  await expect(report.getByText("Eksik", { exact: true })).toHaveCount(3);
  const strength = report.locator("details").filter({ hasText: "Kanıt gücü" });
  const summary = strength.locator("summary");
  const advisor = strength.getByText("Dr. Bilge", { exact: true });
  await expect(advisor).toBeHidden();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(advisor).toBeVisible();
  await expect(strength.getByText(/iki bağımsız ölçüm grubu/)).toBeVisible();
  await expect(strength.getByText(/ortak ölçüm ekle/)).toBeVisible();
  await summary.click();
  await expect(advisor).toBeHidden();
  await report.getByRole("button", { name: /Ek veri topla/ }).click();
  await expect(page.getByText(/Ek veri toplama başladı/).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Ek veri toplama başladı/).first()).toBeVisible();
  await page.goto("/#/finance");
  await expect(page.getByText("Önümüzdeki 12 hafta")).toBeVisible();
});

test("a replacement restores the same device slot on the decision screen", async ({
  page,
}) => {
  await page.goto("/#/new");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.locator(".career-scenario summary").click();
  await page.getByRole("radio", { name: /Klasik/ }).check();
  await click("İleri");
  await page.getByLabel("Dünya tohumu").fill("fault0");
  await click("İleri");
  await click("Kariyeri başlat");
  await page.goto("/#/research/proposals");
  await click("Projeyi başlat");
  await expect(page).toHaveURL(/research\/0$/);
  await click("Haftayı bitir");
  await expect(page.getByText(/Cihaz arızalı/).first()).toBeVisible();
  await expect(page.locator(".week-report")).toContainText("Cihaz arızalı");
  await expect(page.getByText("Çalışma durdu. Süre tahmini beklemede.")).toBeVisible();
  await page.goto("/#/");
  await page.locator(".decision-broken").first().click();
  await page.getByRole("radio", { name: /Aynı yerde/ }).check();
  await click("Onayla");
  await expect(page.locator(".decision-broken")).toHaveCount(0);
  await page.reload();
  await page.goto("/#/research/0");
  await expect(page.getByText(/İlk tahmin/)).toBeVisible();
  await expect(page.getByText(/Cihaz arızalı/)).toHaveCount(0);
});
test("retain blocked comparative method after reload", async ({ page }) => {
  await page.goto("/#/research/new/0");
  const method = page.getByRole("radio", { name: /Karşılaştırmalı/ });
  await method.check();
  await expect(
    page.getByRole("button", { name: "Projeyi başlat" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Taslağı kaydet" }).click();
  const card = page.locator(".proposal").filter({ hasText: "Taslak ·" });
  await expect(card).toHaveCount(1);
  await page.reload();
  await expect(card).toHaveCount(1);
  await expect(
    card.getByRole("button", { name: "Projeyi başlat" }),
  ).toHaveCount(0);
  await card.getByRole("link", { name: "Düzenle" }).click();
  await expect(method).toBeChecked();
  await page.goto("/#/research/proposals");
  await card.getByRole("button", { name: "Taslağı kaldır" }).click();
  await expect(card).toHaveCount(0);
});

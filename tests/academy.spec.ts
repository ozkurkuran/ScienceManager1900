import { test, expect, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
const click = (p: Page, name: string | RegExp) =>
  p
    .getByRole("button", { name, exact: typeof name === "string" })
    .first()
    .click();
async function fresh(p: Page, field: string) {
  await p.goto("/#/new");
  // No field is preselected; one must be chosen to continue.
  await expect(p.getByRole("button", { name: "İleri" })).toBeDisabled();
  await p.getByRole("radio", { name: "Serbest oyun" }).check();
  await p.getByRole("radio", { name: field, exact: true }).check();
  await click(p, "İleri");
  await click(p, "İleri");
  await click(p, "Kariyeri başlat");
  await expect(p.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
}
test("fresh physics and biology games, ten independent slots, reload, overwrite protection and delete", async ({
  page,
}) => {
  await fresh(page, "Fizik");
  await page.goto("/#/research/new");
  expect(
    (await page.locator("#new-q option").allTextContents()).every((x) =>
      x.startsWith("Fizik"),
    ),
  ).toBeTruthy();
  await page.goto("/#/system");
  const slots = page.locator("article.candidate");
  await expect(slots).toHaveCount(10);
  for (let i = 0; i < 10; i++) {
    await slots
      .nth(i)
      .getByRole("button", { name: "Kaydet", exact: true })
      .click();
    await expect(
      slots.nth(i).getByRole("button", { name: "Yükle" }),
    ).toBeVisible();
  }
  await fresh(page, "Biyoloji");
  await page.goto("/#/research/new");
  await expect(page.locator("#new-q option").first()).toContainText("Biyoloji");
  await page.goto("/#/system");
  await page.reload();
  await expect(slots.nth(9)).toContainText("Fizik");
  page.once("dialog", (d) => d.dismiss());
  await slots.nth(9).getByText("Üzerine yaz").click();
  await expect(slots.nth(9)).toContainText("Fizik");
  await slots.nth(9).getByText("Yükle", { exact: true }).click();
  await expect(slots.nth(9).getByText("Yükle", { exact: true })).toBeEnabled();
  await page.goto("/#/research/new");
  await expect(page.locator("#new-q option").first()).toContainText("Fizik");
  await page.goto("/#/system");
  page.once("dialog", (d) => d.accept());
  await slots.first().getByText("Sil", { exact: true }).click();
  await expect(slots.first()).toContainText("Boş");
  await expect(slots.nth(9)).toContainText("Fizik");
});
for (const width of [375, 1360])
  test(
    "academic decisions, chronology and reports " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await fresh(page, "Fizik");
      const go = async (route: string) => {
        await page.goto("/#/" + route);
        await page.locator("main h1").first().waitFor();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      };
      await go("campus");
      await click(page, "Yeni kanat inşa et");
      await expect(page.getByText(/Açılış ·/)).toBeVisible();
      await go("scientists");
      await click(page, /Eğitim ver/);
      await expect(page.getByText(/Sonraki eğitim/)).toBeVisible();
      await go("congress");
      await click(page, "Konferansa kaydol");
      await expect(page.getByText(/Kayıt tamamlandı/)).toBeVisible();
      await go("network");
      await click(page, /İş birliği mektubu gönder/);
      await expect(page.getByText(/Sonraki mektup/)).toBeVisible();
      await go("literature");
      await expect(page.getByText(/Röntgen/).first()).toBeVisible();
      await expect(page.getByText(/Serre/)).toHaveCount(0);
      await page.goto("/#/");
      // Delegation sits in a closed section at the bottom and offers both short and long durations.
      await page.getByText("Kurum yönetimi · 1900–2026").click();
      const span = page.getByLabel("Devir süresi");
      await expect(span.locator("option")).toHaveCount(14);
      await span.selectOption("10");
      // About four years in ten-week steps, so the chronology has entries.
      const delegate = page.getByRole("button", {
        name: /Yönetimi devret · 10/,
      });
      for (let i = 0; i < 21; i++) {
        await expect(delegate).toBeEnabled({ timeout: 20000 });
        await delegate.click();
      }
      await expect(delegate).toBeEnabled({ timeout: 20000 });
      await go("labs");
      await expect(page.getByText(/\/ 49/).first()).toBeVisible();
      await go("honors");
      await expect(page.locator(".timeline li").first()).toBeVisible();
      await go("literature");
      if (width === 375)
        await page.locator("details.paper-story summary").first().click();
      await expect(
        page.getByText(/Simülasyon · Yayın özeti/).first(),
      ).toBeVisible();
      await expect(page.getByText(/Einthoven/).filter({ visible: true }).first()).toBeVisible();
      expect(errors).toEqual([]);
    },
  );

test("a biology career starts with a light microscope it can choose for research", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await fresh(page, "Biyoloji");
  await page.goto("/#/research/new");
  const device = page.locator('input[name="device"]');
  // The microscope comes first; analysis without an instrument stays possible.
  await expect(device).toHaveCount(2);
  await expect(device.first()).toBeChecked();
  await expect(page.getByText("Işık mikroskobu").first()).toBeVisible();
  await expect(page.getByText("Cihazsız analiz").first()).toBeVisible();
  // The market lists biology instruments, not other fields' instruments.
  await page.goto("/#/devices/market");
  await expect(page.getByText("Işık mikroskobu").first()).toBeVisible();
  await expect(page.getByText("Prizma tezgâhı").first()).toBeVisible();
  await expect(page.getByText("Röntgen tüpü")).toHaveCount(0);
  // The funds page explains the conditions of 1900 from the society reports.
  await page.goto("/#/finance/funds");
  await expect(page.getByText("Dönemin koşulları")).toBeVisible();
  await expect(
    page.getByText("Rakiplerin yayınlarını 8 hafta sonra öğrenirsin."),
  ).toBeVisible();
});

test("SCI hire, EDU training and reloading", async ({ page }) => {
  await fresh(page, "Matematik");
  await page.goto("/#/staff");
  await page.getByRole("button", { name: /Albert Einstein/ }).click();
  await expect(
    page.getByRole("rowheader", { name: "Albert Einstein" }),
  ).toBeVisible();
  await page.goto("/#/research/new");
  const field = page.locator("#research-field");
  await expect(field.locator("option")).toHaveCount(3);
  await field.selectOption("PHY");
  await expect(page.locator("#new-q option").first()).toContainText("Fizik");
  await field.selectOption("MAT");
  await expect(page.locator("#new-q option").first()).toContainText("Matematik");
  await page.goto("/#/scientists");
  await expect(page.getByText("SCI-1900-1914-01")).toBeVisible();
  await page.locator("summary").filter({ hasText: "EDU" }).last().click();
  await page.getByRole("button", { name: /Modeli uygula/ }).click();
  await expect(page.getByText("EDU-01", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("EDU-01", { exact: true })).toBeVisible();
  await expect(page.getByText("SCI-1900-1914-01")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("medicine market presents clinical devices first", async ({ page }) => {
  await fresh(page, "Tıp");
  await page.goto("/#/devices/market");
  await expect(page.getByText("Aynalı galvanometre", { exact: true })).toBeVisible();
  await expect(page.getByText("Kimograf", { exact: true })).toBeVisible();
  await expect(page.getByText("Röntgen tüpü", { exact: true })).toBeVisible();
  await expect(page.getByText("Işık mikroskobu", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Telli galvanometre", { exact: true })).toHaveCount(0);
});

test("market filters and supplier reports follow research compatibility", async ({page})=>{
  await fresh(page,"Tıp");
  await page.goto("/#/devices/market");
  const search=page.getByRole("textbox",{name:"Cihaz veya marka"});
  await search.fill("Zeiss");
  const results=page.locator(".market-grid");
  const detail=page.locator(".market-detail");
  await expect(results.getByText("Zeiss apokromatik mikroskop objektifi",{exact:true})).toBeVisible();
  await expect(detail.getByText(/Kullanılmadığında haftalık gider/)).toBeVisible();
  const overview = detail.locator(".market-hero");
  await expect(overview.getByRole("img", { name: /Zeiss .* oyun çizimi/ })).toBeVisible();
  await expect(overview.getByText(/Tarihî referans.*Zeiss/)).toBeVisible();
  await expect(overview.getByText("Kullanım alanları", { exact: true })).toBeVisible();
  await expect(detail.getByRole("heading", { name: "Ölçüm saçılımı" })).toBeVisible();
  await detail.getByRole("button", { name: "Teknik", exact: true }).click();
  await expect(detail.getByText(/EQU-1800-1899-08/)).toBeVisible();
  await expect(detail.getByText("Oyun içi tedarikçi puanları")).toBeVisible();
  await detail.locator(".company-record summary").first().click();
  await expect(detail.locator(".company-record").first()).not.toContainText("/100");
  await expect(detail.getByText(/COM-1800-1899-02/)).toBeVisible();
  await detail.getByRole("button", { name: "Tedarikçiler", exact: true }).click();
  await expect(detail.getByRole("button", { name: /Meridyen/ })).toBeVisible();
  await detail.getByRole("button", { name: "Özet", exact: true }).click();
  await search.fill("");
  await page.getByRole("combobox",{name:"Araştırma konusu",exact:true}).selectOption({label:"Kalp sinyalleri"});
  await expect(results.getByText("Thomson aynalı galvanometresi")).toBeVisible();
  await expect(detail.getByText(/Seçilen konuya uygun.*Kalp sinyalleri/)).toBeVisible();
  await expect(results.getByText(/Zeiss apokromatik/)).toHaveCount(0);
  await page.getByRole("button",{name:"Temizle",exact:true}).click();
  await page.getByRole("combobox",{name:"Bilim dalı",exact:true}).selectOption("GEO");
  await expect(results.getByRole("button", { name: /Milne yatay/ })).toBeVisible();
  await page.locator("summary").filter({hasText:"Şirket arşivi"}).click();
  await page.getByRole("textbox",{name:"Şirket ara"}).fill("Zeiss");
  await expect(page.locator(".company-list summary").first()).toContainText("Zeiss");
});

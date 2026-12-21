import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
for (const width of [390, 1360])
  test("research decisions survive reload " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/new");
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Fizik", exact: true }).check();
    const button = (name: RegExp) => page.getByRole("button", { name }).first();
    await button(/^İleri$/).click();
    await button(/^İleri$/).click();
    await button(/Kariyeri başlat/).click();
    await page
      .locator("summary")
      .filter({ hasText: "Kurum programları" })
      .first()
      .click();
    await button(/Halka açık bilim günü/).click();
    await expect(page.getByText(/Güven 1\/5/).first()).toBeVisible();
    await page.goto("/#/research/proposals");
    await button(/^Projeyi başlat$/).click();
    await expect(page).toHaveURL(/#\/research\/\d+$/);
    await page
      .locator("summary")
      .filter({ hasText: "Araştırma kararları" })
      .click();
    await button(/Konuyu takip et/).click();
    await expect(button(/Takibi bırak/)).toBeVisible();
    await button(/Kör sınama/).click();
    await expect(page.getByText("Kör sınama etkin")).toBeVisible();
    await button(/Temel araştırma çağrısı/).click();
    const project = page.url();
    const management = page.locator(".campaign-details summary").first();
    await page.goto("/#/career");
    await management.click();
    await expect(button(/Başvuruyu bekleterek devret/)).toBeVisible();
    await expect(page.getByText("Etik beyanı gönderin.")).toBeVisible();
    await page
      .getByRole("link", { name: "Projeyi aç ve başvuruyu incele" })
      .click();
    await expect(page).toHaveURL(project);
    await button(/Etik beyanı gönder/).click();
    await expect(page.getByText(/Etik kurul kararı/)).toBeVisible();
    const guide = page.locator(".coach");
    const toggle = guide.locator(".coach-toggle");
    if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
    await expect(guide.getByRole("heading", { name: "Gönderim bekliyor" })).toBeVisible();
    await expect(guide.getByText(/Fon için etik kurul kararı/)).toBeVisible();
    await expect(guide.locator(".btn-primary")).toHaveText("Sıradaki sonuca kadar ilerle");
    await page.goto("/#/career");
    await management.click();
    await expect(button(/Yönetimi devret/)).toBeVisible();
    await expect(page.getByText("Etik beyanı gönderin.")).toHaveCount(0);
    await page.goto(project);
    await expect(page.getByText(/Etik kurul kararı/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Etik kurul kararı/)).toBeVisible();
    await button(/Başvuruyu geri çek/).click();
    await expect(page.getByText(/Etik kurul kararı/)).toHaveCount(0);
    await page.goto("/#/literature");
    await expect(page.getByText("Takip ettiğim konular").first()).toBeVisible();
    await button(/Takibi bırak/).click();
    await expect(page.getByText("Takip ettiğim konular")).toHaveCount(0);
  });

import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
import { execFileSync } from "node:child_process";

for (const width of [1360, 390])
  test("hard career: difficulty, reputation parts and grant history " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/new");
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Fizik", exact: true }).check();
    await page.getByRole("button", { name: "İleri" }).click();
    await page.getByRole("radio", { name: /^Zor/ }).check();
    await page.getByRole("button", { name: "İleri" }).click();
    await expect(page.getByText("Zor", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Kariyeri başlat" }).click();
    await expect(page.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();

    await page.goto("/#/career");
    await expect(page.getByRole("heading", { name: "İtibarın bileşenleri" })).toBeVisible();
    for (const part of ["Verimlilik", "Tanınma", "Etki", "Mali sürdürülebilirlik"])
      await expect(page.getByRole("rowheader", { name: part })).toBeVisible();

    await page.goto("/#/finance/funds");
    await expect(page.getByText("Henüz fon başvurusu yok.")).toBeVisible();
    await page.getByRole("button", { name: "Başvur" }).first().click();
    await expect(page.getByRole("heading", { name: "Başvuru geçmişi" })).toBeVisible();
    await expect(page.getByText(/^(Kabul|Ret)$/).first()).toBeVisible();
    await expect(page.getByText(/^Sonraki:/).first()).toBeVisible();
    const funding = page.getByRole("region", { name: "Proje fonları" });
    await funding.getByRole("link", { name: "Araştırma tekliflerini incele" }).click();
    await page.getByRole("button", { name: "Projeyi başlat" }).first().click();
    await expect(page).toHaveURL(/#\/research\/\d+$/);
    await page.goto("/#/finance/funds");
    await funding.getByRole("button", { name: /^Temel araştırma çağrısı/ }).click();
    await expect(funding.getByText("Devam eden başvuru", { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });

test("the overview flags a grant when its cooldown ends", async ({ page }) => {
  const save = execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { b } from './packages/content/index.ts';
      import { createWorld, serialize, step } from './packages/engine/index.ts';
      const world = createWorld();
      step(world, { type: 'grant', i: 0 });
      while (world.t < b.cooldown[0] - 1) step(world);
      console.log(serialize(world));
    `,
  ]);
  await page.goto("/#/system");
  await page.locator("input[type=file]").setInputFiles({
    name: "before-grant-reopens.json",
    mimeType: "application/json",
    buffer: save,
  });
  await page.goto("/#/");
  await expect(page.getByRole("link", { name: /^Fon başvurusu yeniden açılır/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Açık fon başvuruları var" })).toHaveCount(0);
  await page.getByRole("button", { name: "Haftayı bitir", exact: true }).first().click();
  await page.getByRole("link", { name: "Açık fon başvuruları var" }).click();
  await expect(page.getByRole("button", { name: "Başvur", exact: true }).first()).toBeEnabled();
});

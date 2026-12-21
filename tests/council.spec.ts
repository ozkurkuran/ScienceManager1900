import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
for (const width of [390, 1360]) {
  test("future decisions and 132 scenarios " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/start");
    await page.getByRole("link", { name: /Gelecek laboratuvarı/ }).click();
    const fields = page.locator("main select");
    const options = await fields
      .locator("option")
      .evaluateAll((list) => list.map((x) => (x as HTMLOptionElement).value));
    expect(options).toHaveLength(22);
    const ids = new Set<string>();
    for (const year of [2027, 2041, 2071]) {
      await page.getByRole("button", { name: new RegExp("^" + year) }).click();
      for (const f of options) {
        await fields.selectOption(f);
        for (const s of await page
          .locator(".future-grid small")
          .allTextContents())
          ids.add(s.split(" ")[0]);
      }
    }
    expect(ids.size).toBe(132);
    await fields.selectOption("PHY");
    await page.getByRole("button", { name: /^2027/ }).click();
    await page
      .getByRole("button", { name: /Pilot çalışmayı/ })
      .first()
      .click();
    await page.reload();
    await page.getByRole("button", { name: "Kararı geri al" }).click();
    await expect(page.getByText(/Kalan bütçe 30/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width + 1);
  });
  test(
    "research council, device standards and archive " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#/new");
      await page.getByRole("radio", { name: "Serbest oyun" }).check();
      await page.getByRole("radio", { name: "Fizik", exact: true }).check();
      const button = (name: RegExp) =>
        page.getByRole("button", { name }).first();
      await button(/^İleri$/).click();
      await button(/^İleri$/).click();
      await button(/^Kariyeri başlat$/).click();
      await page
        .getByRole("link", { name: "Araştırma kurulu", exact: true })
        .first()
        .click();
      await button(/Eğitim ve göç/).click();
      await button(/Danışman yap/).click();
      await expect(button(/Danışman yap/)).toBeDisabled();
      await button(/Konuk araştırmacı al/).click();
      await expect(button(/Taşınmayı destekle/)).toBeVisible();
      await button(/Ödül ve kapasite/).click();
      await button(/İkinci işlem hattını/).click();
      await expect(button(/İkinci işlem hattını/)).toHaveCount(0);
      await page.goto("/#/devices/workshop");
      await page
        .locator("summary")
        .filter({ hasText: "İzlenebilirlik" })
        .first()
        .click();
      await button(/Uluslararası standart/).click();
      await expect(page.getByText(/Belge #/).first()).toBeVisible();
      await page.goto("/#/literature");
      await page
        .locator("summary")
        .filter({ hasText: "Fizik haber arşivi" })
        .click();
      await page.goto("/#/research/new");
      await page
        .locator("summary")
        .filter({ hasText: "Tarihsel kaynak dosyası" })
        .click();
      await expect(
        page.getByRole("link", { name: "Kaynağı aç" }).first(),
      ).toBeVisible();
    },
  );
}

test("unsupported future decisions do not spend the budget", async ({
  page,
}) => {
  await page.goto("/#/start");
  await page.evaluate(() =>
    localStorage.setItem(
      "sm1900-scenarios-v1",
      JSON.stringify({ "PHY-F02": "partner" }),
    ),
  );
  await page.getByRole("link", { name: /Gelecek laboratuvarı/ }).click();
  await expect(page.getByRole("button", { name: "Kararı geri al" })).toHaveCount(0);
  await expect(page.getByText(/Kalan bütçe 30/)).toBeVisible();
});

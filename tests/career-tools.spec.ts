import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

for (const width of [390, 1440])
  test(
    "scenario, journal, story and replay " + width,
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width, height: 840 });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true }).first();
      const free = () =>
        page.getByRole("radio", { name: "Serbest oyun" }).check();
      if (width === 390) await startInText(page);
      await page.goto("/#/new");
      await free();
      await page.getByRole("radio", { name: "Kimya", exact: true }).check();
      await button("İleri").click();
      await page.locator("#scenario").selectOption("university");
      await page.locator("#seed").fill("replay-seed");
      await button("İleri").click();
      await page.getByRole("button", { name: "Kariyeri başlat" }).first().click();
      const open = page.locator(".career-bar button").first();
      const dialog = page.locator(".career-modal");
      await open.click();
      await expect(dialog).toContainText("Üniversite laboratuvarı");
      await expect(dialog).toContainText("Ekip 3");
      await dialog.getByLabel("Rakip").selectOption("2");
      await expect(dialog.getByLabel("Rakip")).toHaveValue("2");
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBeTruthy();
      await page.keyboard.press("Escape");
      for (
        let i = 0;
        i < 12 && !(await open.innerText()).includes("Yanıtla");
        i++
      ) {
        await page.getByRole("button", { name: "Zaman seçenekleri" }).first().click();
        await page.getByRole("button", { name: "Akıllı ilerle", exact: true }).click();
        await dialog.getByText("Önemli bir olaya kadar").click();
        await expect(dialog).toHaveCount(0);
        // Metin: in-flow report; Grafik: popover, or only the summary dot when an event dialog opened.
        await expect(page.locator(".week-report, #g-week-summary, .g-week-dot").first()).toBeVisible();
        if (await page.locator("#g-week-summary").count()) await page.keyboard.press("Escape");
      }
      await expect(open).toContainText("Yanıtla");
      await page.reload();
      await open.click();
      const story = page.locator(".story-modal");
      await expect(story).toBeVisible();
      const title = await story.locator("h2").innerText();
      expect(await story.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
      await story.locator(".story-choice:enabled").first().click();
      await expect(story.locator(".story-choice")).toHaveCount(0);
      await expect(story).toContainText("Kararın");
      await story.getByRole("button", { name: "Çalışmaya dön" }).click();
      await expect(story).toHaveCount(0);
      await open.click();
      await expect(dialog.locator(".story-chronicle")).toContainText(title);
      await page.keyboard.press("Escape");
      await page.goto("/#/new");
      await free();
      await page.locator(".quick-career summary").click();
      await page.getByText("Aynı dünyayı yeniden oyna · replay-seed").click();
      await open.click();
      await expect(dialog).toContainText("Üniversite laboratuvarı");
      await expect(dialog.getByLabel("Rakip")).toHaveValue("1");
      await page.keyboard.press("Escape");
      await page.goto("/#/new");
      await page.locator(".quick-career summary").click();
      await button("Son ayarlarımla yeni dünya").click();
      await expect(page.locator(".first-paper, .g-tour")).toBeVisible();
      await page.goto("/#/new");
      await page.locator(".quick-career summary").click();
      await expect(page.locator(".quick-career")).not.toContainText(
        "replay-seed",
      );
      await button("Rastgele kariyer başlat").click();
      await expect(page.locator(".first-paper, .g-tour")).toBeVisible();
      expect(errors).toEqual([]);
    },
  );

test("targeted advancement in free play", async ({ page }) => {
  await startInText(page);
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("radio", {name:"Serbest oyun"}).check();
  for (const name of ["İleri", "İleri", "Kariyeri başlat"])
    await page.getByRole("button", { name, exact: true }).click();
  await page.locator(".coach-toggle").click();
  await page.locator(".coach .btn-primary").click();
  await page.getByRole("button", { name: "Zaman seçenekleri" }).first().click();
  await page.getByRole("button",{name:"Akıllı ilerle",exact:true}).first().click();
  const d = page.locator(".career-modal");
  await expect(d.getByText("Hakem kararına kadar")).toBeDisabled();
  await d.getByText("Sonraki ölçüm veya analize kadar").click();
  await expect(page.locator(".week-report")).toContainText("Yeni sonuç alındı");
  await page.getByRole("button", { name: "Zaman seçenekleri" }).first().click();
  await page.getByRole("button",{name:"Akıllı ilerle",exact:true}).first().click();
  await d.getByText("Araştırma gönderime hazır olana kadar").click();
  await expect(page.locator(".week-report")).toContainText(
    "asgari veri koşulu",
  );
});

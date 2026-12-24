import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
for (const width of [375, 1360]) {
  test(
    "guide alone leads from start through publication " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 830 });
      await page.goto("/#/new");
      await page.getByRole("radio", { name: "Serbest oyun" }).check();
      await page.getByRole("radio", { name: "Fizik", exact: true }).check();
      for (const name of ["İleri", "İleri", "Kariyeri başlat"])
        await page.getByRole("button", { name, exact: true }).click();
      const guide = page.locator(".coach");
      await guide.locator(".coach-toggle").click();
      const act = guide.locator(".btn-primary");
      await expect(act).toHaveText("Önerilen projeyi başlat");
      await guide.locator("summary").click();
      await expect(guide.getByText(/Maaş ve bakım/)).toBeVisible();
      await guide.locator(".coach-toggle").click();
      await page.reload();
      await expect(guide.locator(".coach-toggle")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
      await guide.locator(".coach-toggle").click();
      await act.click();
      await expect(guide.locator("h2")).toContainText("Ölçüm topla");
      await page.reload();
      await expect(guide.locator("h2")).toContainText("Ölçüm topla");
      await expect(act).toHaveText("Sıradaki sonuca kadar ilerle");
      await expect(guide.locator(".research-timing")).toContainText("yaklaşık");
      const steps = new Set<string>();
      for (let i = 0; i < 90; i++) {
        await expect(act).toBeEnabled();
        if ((await guide.locator("h2").innerText()).includes("Yayın çıktı"))
          break;
        steps.add(await guide.locator("[aria-current]").innerText());
        const advancing = (await act.innerText()).includes("kadar ilerle");
        await act.click();
        if (advancing) {
          await expect(page.locator(".week-report summary")).toContainText("Nakit değişimi");
          await expect(page.locator(".week-report [role=status]").first()).toBeVisible();
        }
      }
      await expect(guide.locator("h2")).toContainText("Yayın çıktı");
      // The first paper opens the first chapter; its goal can wait.
      await page.locator("dialog[data-event=chapter]").getByRole("button", { name: "Sonra karar vereyim" }).click();
      expect([...steps]).toEqual(
        expect.arrayContaining(["Ölçüm", "Gönderim", "Hakem"]),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await guide.getByText(/Yayınlarım/).click();
      await expect(page).toHaveURL(/#\/publications/);
      await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
      await guide.locator(".coach-toggle").click();
      await expect(guide.locator("h2")).toContainText("Published");
    },
  );
}

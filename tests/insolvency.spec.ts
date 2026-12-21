import { test, expect } from "@playwright/test";
import { chooseInterface } from "./interface-mode";
import { execFileSync } from "node:child_process";

for (const [mode, width] of [
  ["Grafik", 1440],
  ["Metin", 390],
] as const) {
  test(
    "insolvency opens results from research and survives reload " + mode,
    async ({ page }) => {
      const save = execFileSync(process.execPath, [
        "--import",
        "tsx",
        "--input-type=module",
        "-e",
        `
        import { createWorld, serialize, step, burn } from './packages/engine/index.ts';
        const w = createWorld();
        while (w.labs[0].cash >= burn(w.labs[0]) && w.t < 200) step(w);
        console.log(serialize(w));
      `,
      ]);
      await page.setViewportSize({ width, height: 850 });
      if (mode === "Metin") await chooseInterface(page, mode);
      await page.goto("/#/system");
      await page.locator("input[type=file]").setInputFiles({
        name: "last-week.json",
        mimeType: "application/json",
        buffer: save,
      });
      await page.goto("/#/research");
      const notice = page.locator(".game-over");
      await expect(notice).toHaveCount(0);
      if (mode === "Metin")
        await expect(
          page.getByText("29 Nisan 1901", { exact: true }).first(),
        ).toBeVisible();
      if (mode === "Metin") await page.locator("main").press("Enter");
      else
        await page
          .getByRole("button", { name: "Haftayı bitir", exact: true })
          .first()
          .click();
      await expect(page).toHaveURL(/#\/$/);
      await expect(notice).toContainText("Oyun bitti");
      await expect(notice).toContainText("Nakit 1 ₤ · Haftalık gider 21 ₤");
      await expect(notice).toBeInViewport();
      await expect(
        page.getByRole("heading", { name: "Ödemeler karşılanamadı" }),
      ).toBeVisible();
      await page.goto("/#/research");
      await page.reload();
      await notice.getByText("Sonuçları gör").click();
      await notice.getByText("Kayıtlar").click();
      await page.getByRole("button", { name: "Önceki kayda dön" }).click();
      await expect(notice).toHaveCount(0);
    },
  );
}

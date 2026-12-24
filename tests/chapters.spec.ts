import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { startInText } from "./interface-mode";

/** A career in the week its first paper appeared. */
const firstPaper = () =>
  execFileSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "--input-type=module",
      "-e",
      `import { createWorld, legalActions, projectView, serialize, step } from './packages/engine/index.ts';
      import { nextStep } from './apps/web/src/game/nextStep.ts';
      const w = createWorld('chapter-spec', 1, true, true, [0]);
      const lab = w.labs[0];
      for (let i = 0; i < 120 && !lab.features?.chapters; i++) {
        const view = projectView(w, 0);
        const acts = legalActions(view);
        const next = nextStep(view, acts);
        const type = { start: 'open', submit: 'submit' }[next?.kind];
        step(w, acts.find((c) => c.type === 'revise') ?? (type && acts.find((c) => c.type === type && c.q === next.q)));
      }
      if (!lab.features?.chapters) throw Error('No chapter');
      console.log(serialize(w));`,
    ],
    { encoding: "utf8" },
  );

test.beforeEach(async ({ page }) => startInText(page));
for (const width of [360, 1440])
  test("a chapter goal is chosen, kept and shown " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/#/system");
    await page.locator("input[type=file]").first().setInputFiles({
      name: "career.json",
      mimeType: "application/json",
      buffer: Buffer.from(firstPaper()),
    });
    const dialog = page.locator("dialog[data-event=chapter]");
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Küçük oda, büyük sorular");
    await expect(dialog.locator(".ch-offers li")).toHaveCount(3);
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await dialog.getByRole("button", { name: /Bunu seç/ }).nth(1).click();
    await expect(dialog).toBeHidden();

    await page.goto("/#/");
    await expect(page.locator(".ch-home")).toContainText("Bölüm 1");
    await expect(page.locator(".ch-home").getByRole("meter")).toBeVisible();
    await page.locator(".ch-home a").last().click();
    await expect(page.locator(".ch-current")).toContainText("Rakip");
    await expect(page.locator(".chapter")).toHaveCount(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.reload();
    await expect(page.locator(".ch-current").getByRole("meter")).toBeVisible();
    await expect(dialog).toHaveCount(0);
  });

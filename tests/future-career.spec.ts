import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

/** A solvent career that has just reached the last week of 2026, as a save file. */
let save: Buffer;
test.beforeAll(() => {
  test.setTimeout(240_000);
  save = execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { createWorld, lastWeek, serialize, step } from './packages/engine/index.ts';
      const w = createWorld("future-e2e", 1, true, true, [0]);
      for (let i = 0; i < 80 && w.t < lastWeek && !w.labs[0].dead; i++)
        step(w, { type: "delegate", i: 2026, m: 0, x: 1 });
      if (w.t !== lastWeek || w.labs[0].dead) throw Error("The career ended early in week " + w.t);
      console.log(serialize(w));
    `,
  ], { maxBuffer: 64 * 1024 * 1024 });
});

/** Newspapers, letters and chapter meetings open by themselves; put them aside. */
async function putAside(page: Page) {
  const dialog = page.locator("dialog[open]");
  await dialog.first().waitFor({ timeout: 5000 }).catch(() => undefined);
  for (let i = 0; i < 6 && (await dialog.count()); i++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
  }
  await expect(dialog).toHaveCount(0);
}

for (const [mode, width, height] of [["text", 1440, 900], ["graphic", 390, 844]] as const)
  test(`a career of 2026 can stop, and later go on into 2027 · ${mode} ${width}`, async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.addInitScript((m) => localStorage.setItem("sm1900.interface", m), mode);
    await page.goto("/#/system");
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles({ name: "career.json", mimeType: "application/json", buffer: save });
    const date = page.locator(".clock-date,.g-date").first();
    await expect(date).toContainText("2026", { timeout: 120_000 });

    await page.goto("/#/");
    await putAside(page);
    const goOn = page.getByRole("button", { name: "2100’e doğru devam et" });
    await expect(goOn).toBeVisible();
    await page.getByRole("button", { name: "2026’da bitir" }).click();
    await expect(page.getByText("aynı laboratuvar seni bekliyor")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    await goOn.click();
    await expect(goOn).toHaveCount(0);
    // The first week of 2027 opens the twelfth chapter.
    await putAside(page);
    await page.getByRole("button", { name: /Haftayı bitir|haftayı bitir|1 hf/ }).first().click();
    await expect(date).toContainText("2027", { timeout: 30_000 });
    await page.goto("/#/goals");
    await expect(page.getByText("Onarılabilir yıllar").first()).toBeAttached();

    // The choice is part of the save.
    await page.reload();
    await expect(date).toContainText("2027", { timeout: 120_000 });
    expect(errors).toEqual([]);
  });

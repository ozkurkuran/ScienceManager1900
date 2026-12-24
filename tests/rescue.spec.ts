import { test, expect, type Page } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";
import { execFileSync } from "node:child_process";

/** Runs a script against the engine and returns the save it prints. */
const run = (script: string) =>
  execFileSync(process.execPath, [
    "--import",
    "tsx",
    "--input-type=module",
    "-e",
    `import { createWorld, legalActions, projectView, serialize, step } from './packages/engine/index.ts';` + script,
  ]);
/** Hires a full team at once and waits; the creditors arrive before any income does. */
const insolvent = (seed = "rescue", week?: number) =>
  run(`
    const w = createWorld("${seed}", 1, true, true, [0]);
    for (const i of [1, 2, 3, 4, 5]) step(w, { type: "hire", i });
    while (!w.labs[0].features?.rescue?.open && !w.labs[0].dead) step(w);
    if (${week ?? "w.t"} !== w.t) throw Error("Met in week " + w.t);
    console.log(serialize(w));
  `);

for (const [mode, width] of [
  ["Grafik", 1440],
  ["Metin", 390],
] as const) {
  test("an insolvent laboratory meets its creditors and signs a loan " + mode, async ({ page }) => {
    const buffer = insolvent();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 850 });
    if (mode === "Metin") await chooseInterface(page, mode);
    await page.goto("/#/system");
    await page.locator("input[type=file]").setInputFiles({ name: "rescue.json", mimeType: "application/json", buffer });

    // The meeting opens by itself, states what is at stake and can be put off.
    const meeting = page.locator("dialog.rescue-modal[open]");
    await expect(meeting).toContainText("Üçüncü iflas kariyeri bitirir");
    await expect(meeting.locator(".rescue-path")).toHaveCount(3);
    await expect(page.locator(".game-over")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(meeting).toHaveCount(0);

    // It waits on the home card and does not open again after a reload.
    await page.goto("/#/");
    await page.reload();
    const card = page.locator(".rescue-card:visible").first();
    await expect(card).toContainText("Alacaklılar cevap bekliyor");
    await expect(meeting).toHaveCount(0);
    await card.getByRole("button", { name: "Anlaşmaları gör" }).click();
    await meeting.getByRole("button", { name: "Borcu imzala" }).click();
    await expect(meeting).toHaveCount(0);
    await expect(card).toContainText("Ayağa kalkma dönemi");
    await expect(card).toContainText("Kalan borç");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

const load = (page: Page, buffer: Buffer) =>
  page.locator("input[type=file]").first().setInputFiles({ name: "rescue.json", mimeType: "application/json", buffer });

test("the meeting waits for an open dialog, and opens again in another career of the same week", async ({ page }) => {
  await startInText(page);
  await page.goto("/#/system");
  await page.evaluate(() => {
    const other = document.createElement("dialog");
    other.id = "other";
    document.body.append(other);
    other.show();
  });
  // Both careers reach their meeting in the same week.
  const [first, second] = [insolvent("rescue", 22), insolvent("other", 22)];
  await load(page, first);
  const meeting = page.locator("dialog.rescue-modal[open]");
  // The rescue is known to the page (its button is there), but two dialogs never stack.
  await expect(page.locator('[data-next-step="rescue"]').first()).toBeAttached();
  await page.waitForTimeout(1500);
  await expect(meeting).toHaveCount(0);
  await page.evaluate(() => document.getElementById("other")!.remove());
  await expect(meeting).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(meeting).toHaveCount(0);

  await load(page, second);
  await expect(meeting).toBeVisible();
});

test("a second insolvency shows the debt that is left", async ({ page }) => {
  await startInText(page);
  await page.goto("/#/system");
  await load(
    page,
    run(`
      const w = createWorld("rescue", 1, true, true, [0]);
      const lab = w.labs[0];
      const hire = () => { for (const c of legalActions(projectView(w, 0)).filter((c) => c.type === "hire")) { try { step(w, c); } catch {} } };
      hire();
      while (!lab.features?.rescue?.open) step(w);
      step(w, { type: "rescue", i: 1 });
      while (!lab.features.rescue.open && !lab.dead) step(w);
      if (!lab.features.rescue.open?.debt) throw Error("No debt");
      console.log(serialize(w));
    `),
  );
  const meeting = page.locator("dialog.rescue-modal[open]");
  await expect(meeting.locator("[data-debt]")).toContainText("bu borç silinmez");
  await expect(meeting.locator(".rescue-path")).toHaveCount(2);
});

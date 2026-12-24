import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

const HOUR = 3600000;
/** Ten weeks into a career, written by the engine in its own process. */
const career = execFileSync(
  process.execPath,
  [
    "--import",
    "tsx",
    "--input-type=module",
    "-e",
    `import { createWorld, enableHistory, serialize, setScenario, step } from './packages/engine/index.ts';
    const w = createWorld('returning', 1, true, true, [0]);
    w.identity = { lab: 'Eski Kurum', founder: 'Deneme' };
    setScenario(w, 'standard');
    enableHistory(w);
    for (let i = 0; i < 10; i++) step(w);
    process.stdout.write(serialize(w));`,
  ],
  { encoding: "utf8" },
);
async function open(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("sm1900.interface")) localStorage.setItem("sm1900.interface", "text");
  });
  await page.goto("/#/system");
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "career.json", mimeType: "application/json", buffer: Buffer.from(career) });
  await expect(page.locator("body")).toContainText("12 Mart 1900");
}
async function startWeek(page: Page) {
  await page.goto("/#/new");
  await page.getByRole("button", { name: "Bu haftayı oyna" }).click();
  await page.getByRole("button", { name: "Sakla ve haftaya başla" }).click();
}
/** The same institute later on, with papers of its own. */
const published = () =>
  execFileSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "--input-type=module",
      "-e",
      `import { createWorld, serialize, setScenario, step } from './packages/engine/index.ts';
      const w = createWorld('returning', 1, true, true, [0]);
      w.identity = { lab: 'Eski Kurum', founder: 'Deneme' };
      setScenario(w, 'standard');
      step(w, { type: 'delegate', i: 1901, m: 0, x: 1 });
      if (w.labs[0].dead || !w.papers.some((p) => p.a === 0)) throw Error('No own paper by week ' + w.t);
      process.stdout.write(serialize(w));`,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
const recap = (page: Page) => page.getByRole("dialog", { name: "Kaldığın yer" });

test("the weekly career keeps the open career in a slot", async ({ page }) => {
  await open(page);
  await startWeek(page);
  await expect(page.getByRole("region", { name: "Haftanın kariyeri" })).toContainText("208 hafta kaldı");
  await page.goto("/#/system");
  await expect(page.locator(".candidate").first()).toContainText("Eski Kurum");
});

for (const mode of ["text", "graphic"])
  test(`a running career is not offered another career on its home screen · ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem("sm1900.interface", m), mode);
    await page.goto("/#/system");
    await page
      .locator("input[type=file]")
      .setInputFiles({ name: "career.json", mimeType: "application/json", buffer: Buffer.from(published()) });
    await expect(page.locator("body")).toContainText(/30 Ara(lık)? 1901/);
    await page.goto("/#/");
    await expect(page.locator("body")).toContainText("Eski Kurum");
    // Long enough for the home cards to appear.
    await page.waitForTimeout(1500);
    await expect(page.getByText("Haftanın kariyeri")).toHaveCount(0);
    // The weekly career stays available where a new career is started.
    await page.goto("/#/new");
    await expect(page.getByRole("button", { name: "Bu haftayı oyna" })).toBeVisible();
  });

test("a slot that cannot be written stops the weekly start", async ({ page }) => {
  // The worker owns the saves, so the fault goes into its script.
  await page.route(/worker[^/]*\.[jt]s/, async (route) => {
    const response = await route.fetch();
    const fault = `;{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){
      if(String(k).startsWith("save:"))throw new DOMException("full","QuotaExceededError");return put.call(this,v,k)}}`;
    await route.fulfill({ response, body: (await response.text()) + "\n" + fault });
  });
  await open(page);
  await startWeek(page);
  await expect(page.getByRole("alert").filter({ hasText: "yeni kariyer başlatılmadı" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/#/");
  await expect(page.locator("body")).toContainText("12 Mart 1900");
});

test("the recap opens after a real break, not after a reload", async ({ page }) => {
  await open(page);
  await page.goto("/#/");
  await page.reload();
  await expect(page.locator("body")).toContainText("12 Mart 1900");
  // Longer than the recap needs to appear.
  await page.waitForTimeout(1500);
  await expect(recap(page)).toHaveCount(0);
  await page.evaluate((away) => {
    const seen = JSON.parse(localStorage.getItem("sm1900.lastSeen")!);
    const old = JSON.stringify({ ...seen, at: seen.at - away });
    addEventListener("pagehide", () => localStorage.setItem("sm1900.lastSeen", old));
  }, 5 * HOUR);
  await page.reload();
  await expect(recap(page)).toContainText("5 saat");
  await recap(page).getByRole("button", { name: "Devam et" }).click();
  await expect(recap(page)).toHaveCount(0);
});

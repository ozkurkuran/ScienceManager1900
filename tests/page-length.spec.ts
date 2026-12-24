import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

/** A delegated career up to the end of `year`, as a save file. */
const careerUntil = (year: number) =>
  execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { createWorld, serialize, step, yearAt } from './packages/engine/index.ts';
      const w = createWorld("pages", 1, true, true, [0]);
      // The manager stops when the creditors meet; delegating again accepts their default.
      for (let i = 0; i < 60 && yearAt(w.t + 1) <= ${year} && !w.labs[0].dead && w.t < 6620; i++)
        step(w, { type: "delegate", i: ${year}, m: 0, x: 1 });
      console.log(serialize(w));
    `,
  ], { maxBuffer: 64 * 1024 * 1024 });

/** Heights in screens; the shell scrolls the document in both interfaces. */
const screens = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight / innerHeight);

const PAGES = [
  "/career",
  "/career?section=letters",
  "/career?section=institute",
  "/career?section=history",
  "/knowledge",
  "/knowledge?section=mine",
  "/honors",
  "/finance/funds",
  "/publications",
  "/research/proposals",
  "/system/manual",
  "/",
];
const LIMITS = [
  [1440, 900, 4],
  [390, 844, 7],
] as const;

async function load(page: Page, save: Buffer, year: number) {
  await page.goto("/#/system");
  await page.locator("input[type=file]").setInputFiles({ name: "long.json", mimeType: "application/json", buffer: save });
  await expect(page.locator(".clock-date,.g-date").first()).toContainText(String(year), { timeout: 90_000 });
}

for (const year of [1930, 2026])
  for (const mode of ["graphic", "text"] as const)
    test(`long pages stay short in ${year}, ${mode}`, async ({ page }) => {
      test.setTimeout(240_000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      if (mode === "text") await startInText(page);
      await load(page, careerUntil(year), year);
      const tooLong: string[] = [];
      for (const [width, height, screensMax] of LIMITS) {
        await page.setViewportSize({ width, height });
        for (const path of PAGES) {
          // The overview is a fixed set of cards (guide, chapter, lab, news), not a growing list.
          const limit = path === "/" ? screensMax + 1 : screensMax;
          await page.goto("/#" + path);
          await expect(page.locator("#main h1, #main h2").first()).toBeVisible();
          await expect
            .poll(() => screens(page), { timeout: 5_000 })
            .toBeLessThanOrEqual(limit)
            .catch(async () => tooLong.push(`${width} ${path}: ${(await screens(page)).toFixed(1)} > ${limit}`));
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (overflow > 1) tooLong.push(`${width} ${path}: ${overflow}px too wide`);
        }
      }
      expect(tooLong).toEqual([]);
      expect(errors).toEqual([]);
    });

test("sections and filters survive a reload and every record stays reachable", async ({ page }) => {
  test.setTimeout(120_000);
  await load(page, careerUntil(1930), 1930);
  await page.goto("/#/career");
  await page.getByRole("link", { name: /^Bütün tarihçe/ }).click();
  await expect(page).toHaveURL(/#\/career\?section=history$/);
  await page.getByLabel("Dönem").selectOption("1900");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Kurum tarihçesi" })).toBeVisible();
  await expect(page.getByLabel("Dönem")).toHaveValue("1900");
  await expect(page.getByRole("link", { name: "Bilanço ve tarihçe" })).toHaveAttribute("aria-current", "page");
  const status = page.locator("#main").getByRole("status").filter({ hasText: "olay" });
  const total = Number((await status.innerText()).match(/\d+/)![0]);
  const more = page.getByRole("button", { name: /^Daha fazla göster/ });
  while (await more.count()) await more.press("Enter");
  // The same button stays, now shortening the list, so the keyboard keeps its place.
  if (total > 30) await expect(page.getByRole("button", { name: "Listeyi kısalt" })).toBeFocused();
  await expect(page.locator(".timeline > li")).toHaveCount(total);

  await page.goto("/#/knowledge");
  const row = page.locator(".fold-row").first();
  const topic = (await row.locator("strong").innerText()).split(" · ")[1];
  await expect(row.locator(".kv")).toHaveCount(0);
  await row.locator("summary").press("Enter");
  await expect(row.locator(".kv")).toBeVisible();
  await page.getByLabel("Konu ara").fill(topic);
  await expect(page.locator(".fold-row").first()).toContainText(topic);
  await page.reload();
  await expect(page.getByLabel("Konu ara")).toHaveValue(topic);

  await page.goto("/#/system/manual?section=nonexistent");
  await expect(page.getByTestId("user-manual").locator(".manual-section-body")).toHaveCount(1);
});

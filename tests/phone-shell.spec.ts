import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import type { Lang } from "../apps/web/src/i18n";

const LANGUAGES = Object.keys({ tr: 1, en: 1, de: 1, fr: 1, es: 1, nl: 1, it: 1 } satisfies Record<Lang, 1>) as Lang[];

/** An insolvent laboratory: the creditors wait on the home screen, the cash on the finance page. */
let save: Buffer;
test.beforeAll(() => {
  save = execFileSync(process.execPath, [
    "--import",
    "tsx",
    "--input-type=module",
    "-e",
    `import { createWorld, serialize, step } from './packages/engine/index.ts';
     const w = createWorld("rescue", 1, true, true, [0]);
     for (const i of [1, 2, 3, 4, 5]) step(w, { type: "hire", i });
     while (!w.labs[0].features?.rescue?.open && !w.labs[0].dead) step(w);
     console.log(serialize(w));`,
  ]);
});

async function load(page: Page, mode: "text" | "graphic") {
  await page.addInitScript((m) => localStorage.setItem("sm1900.interface", m), mode);
  await page.goto("/#/system");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({ name: "career.json", mimeType: "application/json", buffer: save });
  await page.locator("dialog.rescue-modal[open]").waitFor();
  await page.keyboard.press("Escape");
}

async function speak(page: Page, lang: Lang) {
  await page.evaluate((value) => {
    const settings = JSON.parse(localStorage.getItem("sm1900.settings") ?? "{}");
    localStorage.setItem("sm1900.settings", JSON.stringify({ ...settings, lang: value }));
    localStorage.lang = value;
  }, lang);
  await page.goto("/#/");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
}

/** Whether the drawn boxes of two elements share any pixel. */
const overlaps = (page: Page, a: string, b: string) =>
  page.evaluate(
    ([first, second]) => {
      const box = (selector: string) => {
        const shown = [...document.querySelectorAll(selector)].find((el) => el.getClientRects().length);
        if (!shown) throw Error("Not on screen: " + selector);
        const range = document.createRange();
        range.selectNodeContents(shown);
        return selector.includes("badge") || !shown.textContent
          ? shown.getBoundingClientRect()
          : range.getBoundingClientRect();
      };
      const [p, q] = [box(first), box(second)];
      return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
    },
    [a, b],
  );
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const lengthen = (page: Page, selector: string, text: string) =>
  page.locator(selector).first().evaluate((el, value) => (el.textContent = value), text);

test("the phone bar shows the cash and the dock keeps its badge off the label", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 360, height: 780 });
  await load(page, "graphic");
  for (const lang of LANGUAGES) {
    await speak(page, lang);
    for (const width of [360, 390, 430]) {
      await page.setViewportSize({ width, height: 780 });
      for (const path of ["/", "/finance"]) {
        await page.goto("/#" + path);
        const where = `${lang} ${width} ${path}`;
        const cash = page.locator(".g-mcash");
        await expect(cash, where).toBeVisible();
        await expect(cash, where).toHaveText(/\d/);
        const current = ".g-desk > a[aria-current]";
        await expect(page.locator(current + " .badge"), where).toHaveText("1");
        expect(await overlaps(page, current + " .badge", current + " .g-l-short, " + current + " > span:nth-child(2)"), where).toBe(false);
        // The dock's icons must not cover each other either.
        expect(await overlaps(page, current + " .badge", ".g-desk > a:not([aria-current]) .g-desk-icon"), where).toBe(false);
        await lengthen(page, ".g-mcash", "-12.345.678 ₺");
        expect(await overlaps(page, ".g-mcash", ".g-clock > *"), where).toBe(false);
        expect(await overflow(page), where).toBeLessThanOrEqual(0);
      }
      await page.reload();
    }
  }
});

test("the text header keeps a long cash amount readable on a phone", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 360, height: 780 });
  await load(page, "text");
  for (const lang of LANGUAGES) {
    await speak(page, lang);
    const cash = ".m-stats > div:nth-child(1) dd";
    await expect(page.locator(cash), lang).toBeVisible();
    await lengthen(page, cash, "-12.345.678,90 ₺");
    expect(await overlaps(page, cash, ".m-stats > div:nth-child(2) dd"), lang).toBe(false);
    expect(await overlaps(page, ".m-stats > div:nth-child(2) dd", ".m-stats > div:nth-child(3) dd"), lang).toBe(false);
    expect(await overflow(page), lang).toBeLessThanOrEqual(0);
  }
});

test("the dock names what its numbers mean", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, "graphic");
  await page.goto("/#/");
  const dock = page.locator(".g-desk");
  await expect(dock.getByRole("link", { name: "Lab · Seni bekleyen iş: 1" })).toBeVisible();
  await expect(dock.getByRole("link", { name: "Para · Seni bekleyen iş: 1" })).toBeVisible();
  // Staff were hired and letters came in, but nothing there waits for an answer.
  await expect(dock.locator('[data-slot="institute"] .badge')).toHaveCount(0);
  await expect(dock.getByRole("link", { name: "Masa · Yeni" })).toBeVisible();
});

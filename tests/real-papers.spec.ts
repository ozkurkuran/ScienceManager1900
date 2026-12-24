import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

/** A career handed over until the given year, as a save file. */
const saveOf = (year: number) =>
  execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { createWorld, serialize, step, yearAt } from './packages/engine/index.ts';
      const w = createWorld("real-papers", 1, true, true, [0]);
      for (let i = 0; i < 80 && yearAt(w.t) < ${year} && !w.labs[0].dead; i++)
        step(w, { type: "delegate", i: ${year}, m: 0, x: 1 });
      console.log(serialize(w));
    `,
  ], { maxBuffer: 64 * 1024 * 1024 });

async function load(page: Page, year: number) {
  await page.goto("/#/system");
  await page.locator("input[type=file]").first()
    .setInputFiles({ name: "career.json", mimeType: "application/json", buffer: saveOf(year) });
  await expect(page.locator(".clock-date,.g-date").first()).toContainText(String(year), { timeout: 60_000 });
}

test("real papers wait for their date, then open as journal pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await startInText(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await load(page, 1900);
  await page.goto("/#/literature");
  await expect(page.getByText(/Henüz bir makale çıkmadı/)).toBeVisible();

  await load(page, 1912);
  await page.goto("/#/literature");
  // Oldham’s paper is dated 1906 only, Wegener’s 1912: that one must still wait.
  await expect(page.getByText(/· α ve β parçacıklarının madde tarafından saçılması/)).toBeVisible();
  await expect(page.getByText(/· Kıtaların oluşumu/)).toHaveCount(0);
  await chooseInterface(page, "Grafik");
  await page.goto("/#/literature");
  await page.locator(".rp-teaser").click();
  const tab = page.getByRole("tab", { name: "Tarihten makaleler" });
  await expect(tab).toHaveAttribute("aria-selected", "true");
  const rows = page.locator(".rp-row");
  expect(await rows.count()).toBeGreaterThan(10);
  for (const year of await page.locator(".rp-row .rp-year").allTextContents()) expect(Number(year)).toBeLessThan(1913);

  await page.locator('[data-paper="einstein-relativity"]').click();
  const sheet = page.locator(".rp-page");
  await expect(sheet).toHaveAttribute("data-era", "letterpress");
  await expect(sheet.getByRole("heading", { name: "Hareketli cisimlerin elektrodinamiği üzerine" })).toBeVisible();
  await expect(sheet.getByText("Zur Elektrodynamik bewegter Körper")).toBeVisible();
  await expect(sheet.getByText("26 Eylül 1905")).toBeVisible();
  await expect(sheet.getByRole("link")).toHaveAttribute("href", "https://doi.org/10.1002/andp.19053221004");
  await sheet.getByRole("button", { name: /Sonraki makale/ }).click();
  await expect(sheet.getByRole("heading", { name: /enerji içeriğine/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(900);

  // A release reloads open pages; an address naming both kinds of paper keeps the real one open.
  await page.goto("/#/literature?paper=0/0&real=einstein-relativity");
  await page.reload();
  await expect(sheet.getByRole("heading", { name: "Hareketli cisimlerin elektrodinamiği üzerine" })).toBeVisible();

  // Another view closes the paper; the address no longer names it.
  await page.getByRole("tab", { name: "Dergi rehberi" }).click();
  await expect(page).not.toHaveURL(/real=/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Gerçek" }).click();
  await page.locator('[data-paper="einstein-light"]').click();
  await expect(page.locator(".rp-shelf")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: /Yayınlara dön/ }).click();
  await expect(page.locator(".rp-shelf")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
});

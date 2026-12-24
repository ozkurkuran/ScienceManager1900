import { test, expect, type Page } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";

/** A career with a running project and about a year of world papers, in Metin. */
async function career(page: Page) {
  await startInText(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.goto("/#/research/proposals");
  await page.getByRole("button", { name: /^Projeyi başlat$/ }).first().click();
  await expect(page).toHaveURL(/#\/research\/\d+$/);
  await page.goto("/#/career");
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await page.getByLabel("Devir süresi").selectOption("10");
  const delegate = page.getByRole("button", { name: /Yönetimi devret · 10/ });
  for (let i = 0; i < 5; i++) await delegate.click();
  await expect(delegate).toBeEnabled();
}

const COLUMN = {
  Grafik: { "/research": ".g-lab-side", "/literature": ".g-lit-record" },
  Metin: { "/research": ".wide-side", "/literature": ".wide-side" },
};
const FRAME = { Grafik: ".g-paper", Metin: "#main" };

for (const mode of ["Grafik", "Metin"] as const)
  test("research and literature fill the right side of wide screens · " + mode, async ({ page }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await career(page);
    await chooseInterface(page, mode);
    for (const [width, height] of [[1440, 900], [1920, 1080]])
      for (const path of ["/research", "/literature"] as const) {
        await page.setViewportSize({ width, height });
        await page.goto("/#" + path);
        const column = page.locator(COLUMN[mode][path]);
        await expect(column).toBeVisible();
        const box = (await column.boundingBox())!;
        const frame = (await page.locator(FRAME[mode]).boundingBox())!;
        const label = path + " " + width;
        // The column reaches the page margin, starts right of the middle and has content.
        expect(frame.x + frame.width - (box.x + box.width), label).toBeLessThanOrEqual(40);
        expect(box.x, label).toBeGreaterThan(frame.x + frame.width / 2);
        expect(box.height, label).toBeGreaterThan(height / 3);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), label).toBeLessThanOrEqual(0);
      }
    // Narrower than the breakpoint there is one column, as before.
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/#/research");
    await expect(page.locator(FRAME[mode])).toBeVisible();
    await expect(page.locator(".g-lab-side, .wide-side")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

test("the chosen record is in the address, stays in view and gives the focus back", async ({ page }) => {
  test.setTimeout(120000);
  await career(page);

  // Metin: a project from the table.
  await page.goto("/#/research");
  const overview = page.getByRole("button", { name: /^Özet · / }).first();
  await overview.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/research\?project=\d+$/);
  const side = page.locator(".wide-side");
  await expect(side.getByRole("heading", { name: "Seçili araştırma" })).toBeVisible();
  await page.reload();
  await expect(side.getByRole("heading", { name: "Seçili araştırma" })).toBeVisible();
  await side.getByRole("button", { name: "Kapat" }).click();
  await expect(page).toHaveURL(/#\/research$/);
  await expect(overview).toBeFocused();

  // Metin: a paper from the list; choosing one low on the page does not scroll it.
  await page.goto("/#/literature");
  const papers = page.locator(".wide-papers .record-row");
  await expect(papers.first()).toHaveAttribute("aria-pressed", "true");
  await papers.last().scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await papers.last().click();
  await expect(papers.last()).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/#\/literature\?paper=\d+\/\d+$/);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await expect(side.getByRole("heading", { name: /Seçili yayın künyesi/ })).toBeInViewport();

  // Grafik: a paper from the publication archive.
  await chooseInterface(page, "Grafik");
  await page.goto("/#/research");
  const card = page.locator(".g-archive-list button").last();
  await card.click();
  await expect(page).toHaveURL(/#\/research\?paper=\d+\/\d+$/);
  await page.reload();
  const record = page.locator(".g-lab-side .g-lit-record");
  await expect(record).toBeVisible();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(record.locator("header")).toBeInViewport();
  await record.getByRole("button", { name: /Yayınlara dön/ }).click();
  await expect(record).toHaveCount(0);
  await expect(card).toBeFocused();
  await expect(page.locator(".g-lab-side .g-cork")).toBeVisible();
});

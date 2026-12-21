import { test, expect, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const endWeek = async (page: Page) => {
  const before = await page
    .locator(".clock-date, .m-date")
    .first()
    .textContent()
    .catch(() => null);
  await page.getByRole("button", { name: "Haftayı bitir" }).first().click();
  if (before !== null)
    await expect(page.locator(".clock-date, .m-date").first()).not.toHaveText(
      before,
    );
};
const go = (page: Page, route: string) => page.goto("/#" + route);

for (const width of [1360, 375])
  test("career " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.setViewportSize({ width, height: 900 });
    await go(page, "/research/proposals");
    const start = page.getByRole("button", { name: "Projeyi başlat" }).first();
    await start.waitFor();
    await page.screenshot({ path: "test-results/start" + width + ".png" });
    await start.click();
    await expect(page).toHaveURL(/#\/research\/\d+/);
    const detail = page.url();
    await go(page, "/");
    await endWeek(page);
    await page.goto(detail);
    await expect(page.getByText(/3 ölçüm/).first()).toBeVisible();
    await page.getByRole("button", { name: /Nova Acta/ }).click();
    await go(page, "/");
    await endWeek(page);
    await endWeek(page);
    await go(page, "/inbox");
    await expect(page.getByText(/Makale yayımlandı/).first()).toBeVisible();
    await page.reload();
    await go(page, "/publications");
    await expect(page.getByText(/Nova Acta/).first()).toBeVisible();
    await go(page, "/system");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "JSON indir" }).click();
    const save = await (await download).path();
    const result = execFileSync(process.execPath, [
      "--import",
      "tsx",
      "--input-type=module",
      "-e",
      "import {createWorld,step,serialize} from './packages/engine/index.ts';const w=step(createWorld(),{type:'open',q:0,d:0,m:0});step(w);step(w,{type:'submit',q:0,i:0});step(w);step(w);console.log(serialize(w))",
    ]).toString();
    expect(JSON.parse(readFileSync(save, "utf8"))).toEqual(JSON.parse(result));
    await page.locator("input[type=file]").setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await expect(page.getByRole("alert")).toBeVisible();
    await page.reload();
    await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
    await go(page, "/publications");
    await expect(
      page.getByRole("heading", { name: "Publications" }),
    ).toBeVisible();
    await expect(page.getByText(/Nova Acta/).first()).toBeVisible();
    for (const route of [
      "/",
      "/inbox",
      "/research",
      "/research/new",
      "/labs",
      "/devices/market",
      "/devices/workshop",
      "/staff",
      "/finance",
      "/finance/funds",
      "/literature",
      "/knowledge",
      "/rivals",
      "/career",
      "/system",
    ]) {
      await go(page, route);
      await page.locator("main").first().waitFor();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    const percent = await page.evaluate(() =>
      document.body.innerText.includes("%"),
    );
    expect(percent).toBe(false);
    expect(errors).toEqual([]);
  });

test("financing, equipment, review, recovery", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  const click = (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .first()
      .click();
  await go(page, "/finance/funds");
  await click("Başvur");
  await expect(page.getByText("1.875 ₤").first()).toBeVisible();
  await go(page, "/research/proposals");
  await click("Projeyi başlat");
  const detail = page.url();
  await endWeek(page);
  await page.goto(detail);
  await click(/Annales Polaris/);
  for (let i = 0; i < 5; i++) await endWeek(page);
  await page.goto(detail);
  await click(/Revizyon gönder/);
  for (let i = 0; i < 5; i++) await endWeek(page);
  await go(page, "/publications");
  await expect(page.getByText(/Annales Polaris/).first()).toBeVisible();
  await go(page, "/devices/workshop");
  await click(/Kalibre et/);
  await expect(page.getByText(/#1/).first()).toBeVisible();
  await go(page, "/staff");
  await click("İşe al");
  await expect(page.getByText("Sözleşmeyi bitir").first()).toBeVisible();
  await go(page, "/system");
  const dl = page.waitForEvent("download");
  await click("JSON indir");
  const file = await (await dl).path();
  await click("Önceki kayda dön");
  await go(page, "/staff");
  await expect(page.getByText("Sözleşmeyi bitir")).toHaveCount(0);
  await go(page, "/system");
  await page.locator("input[type=file]").setInputFiles(file);
  await go(page, "/staff");
  await expect(page.getByText("Sözleşmeyi bitir").first()).toBeVisible();
});

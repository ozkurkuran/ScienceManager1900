import { expect, test } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
test("landscape status, grouped menu, split views and rotation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [844, 667, 568]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 320 });
    for (const path of [
      "",
      "more",
      "labs",
      "research/new",
      "inbox",
      "system/settings",
      "staff",
      "devices/market",
    ]) {
      await page.goto("/#/" + path);
      await page.locator(".wide-status").waitFor();
      if (!path) {
        const clock = await page.locator(".mini-clock").boundingBox();
        const menu = await page.locator(".tabbar a").last().boundingBox();
        expect(clock!.x).toBeGreaterThanOrEqual(menu!.x + menu!.width);
      }
      if (path === "more") {
        await page.locator(".wide-menu nav button").nth(1).click();
        await expect(page.locator(".wide-menu a")).toHaveCount(3);
        await expect(page.locator('.wide-menu a[href="#/research/proposals"] .nav-count')).toBeVisible();
        await page.locator(".wide-menu nav button").last().click();
        await expect(page.locator('.wide-menu a[href="#/changelog"]')).toBeVisible();
      }
      if (path === "labs") {
        await expect(page.locator(".device-panel")).toBeVisible();
        await page.locator(".legend button").nth(1).click();
        await expect(page.locator(".device-panel h3")).toContainText("2.");
        await page
          .locator(".split-lab .card-scene")
          .evaluate((e) => (e.scrollTop = 0));
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (path === "research/new")
        await expect(page.locator(".research-setup")).toBeVisible();
      if (path === "inbox")
        await expect(page.locator(".message-preview")).toBeVisible();
      if (width !== 667)
        await page.screenshot({
          path:
            "scratch/mobile-" + width + "-" + path.replace("/", "-") + ".png",
        });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width + " " + path,
      ).toBeLessThanOrEqual(width);
    }
  }
  await page.goto("/#/research/new");
  const topic = page.locator("#new-q");
  await topic.selectOption({ index: 1 });
  const value = await topic.inputValue();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".wide-status")).toHaveCount(0);
  await expect(topic).toHaveValue(value);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(topic).toHaveValue(value);
  await page.locator(".wide-status a[href='#/staff']").click();
  await expect(page).toHaveURL(/#\/staff$/);
  await page.goto("/#/system/settings");
  await page.getByRole("switch", { name: "Yatay oyun düzeni" }).click();
  await page.reload();
  await expect(page.locator(".m-header")).toBeVisible();
  expect(errors).toEqual([]);
});

test("landscape follows all density presets and scale across rotation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const read = async () =>
    page.locator(".app-mobile").evaluate((root) => {
      const style = (selector: string) =>
        getComputedStyle(root.querySelector(selector)!);
      return [
        parseFloat(style(".card").paddingTop),
        parseFloat(style(".content").rowGap),
        parseFloat(style(".wide-status strong").fontSize),
        parseFloat(style(".card").fontSize),
      ];
    });
  await page.goto("/#/system/settings");
  let last: number[] = [];
  for (const density of ["dense", "compact", "standard", "relaxed"]) {
    await page
      .getByRole("combobox", { name: "Ekran yoğunluğu" })
      .selectOption(density);
    const values = await read();
    last.forEach((v, i) => expect(values[i]).toBeGreaterThan(v));
    last = values;
  }
  await page.getByRole("slider", { name: "Arayüz ölçeği" }).press("Home");
  const reduced = await read();
  expect(reduced[0]).toBeLessThan(last[0]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("combobox", { name: "Ekran yoğunluğu" })
    .selectOption("compact");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.reload();
  await expect(page.locator(".app-mobile")).toHaveAttribute(
    "data-density",
    "compact",
  );
  await expect(page.getByRole("slider", { name: "Arayüz ölçeği" })).toHaveValue("85");
  await expect(page.locator(".wide-status")).toBeVisible();
});

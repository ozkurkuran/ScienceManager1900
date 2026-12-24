import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
test("career setup previews and saves mobile text density", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#/new");
  const preview = page.locator(".density-preview");
  const group = page.getByRole("group", { name: "Mobil ekran yoğunluğu" });
  for (const [name, padding, size] of [
    ["Rahat", 16, 20],
    ["Standart", 14, 18],
    ["Kompakt", 9, 17],
    ["Yoğun", 6, 16],
  ] as const) {
    const button = group.getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(preview.locator(".stat").first()).toHaveCSS("padding-top", padding + "px");
    await expect(preview.locator(".stat-value").first()).toHaveCSS("font-size", size + "px");
    expect(await group.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(320);
  }
  await page.reload();
  await expect(preview).toHaveAttribute("data-density", "dense");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  const next = page.getByRole("button", { name: "İleri", exact: true });
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.locator(".app.app-mobile")).toHaveAttribute("data-density", "dense");
});

test("mobile management layout, pins, lists, rotation and reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const go = async (s: string) => {
    await page.goto("/#/" + s);
    await page.locator(".app-mobile").waitFor();
  };
  const fits = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await go("system/settings");
  await page
    .getByRole("combobox", { name: "Ekran yoğunluğu" })
    .selectOption("dense");
  await page.getByRole("slider", { name: "Arayüz ölçeği" }).press("End");
  await page.getByRole("combobox", { name: /Alt menüdeki/ }).selectOption("7");
  await page.getByText("Alt menüyü özelleştir").click();
  await page.getByLabel("Kısayol 1").selectOption("/staff");
  await page.getByRole("switch", { name: /Kart yerine/ }).click();
  await page.getByRole("switch", { name: /Kompakt üst/ }).click();
  await page.reload();
  const tabs = page.locator(".tabbar a");
  await expect(tabs).toHaveCount(7);
  await expect(tabs.first()).toHaveAttribute("href", "#/staff");
  await expect(page.getByRole("slider", { name: "Arayüz ölçeği" })).toHaveValue("115");
  await fits();
  for (const path of ["staff", "research/proposals"]) {
    await go(path);
    await page.locator(".record-row").first().click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    expect(
      await sheet.evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await fits();
  }
  await go("devices/market");
  await expect(page.locator(".market-grid")).toBeVisible();
  await fits();
  await go("");
  await page.locator(".mini-clock").waitFor();
  const clockBar = page.locator(".mini-clock");
  const pause = clockBar.getByRole("button", { name: "Duraklat" });
  await expect(pause).toHaveCount(0);
  await clockBar.getByRole("button", { name: "Zaman seçenekleri" }).click();
  await clockBar.getByRole("button", { name: "Hız ×1" }).click();
  await expect(clockBar.getByRole("button", { name: "Hız ×1" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(pause).toBeVisible();
  await fits();
  // Leaving the desk pauses the clock.
  await go("more");
  await go("");
  await clockBar.waitFor();
  await expect(pause).toHaveCount(0);
  for (const [width, height] of [
    [320, 700],
    [375, 812],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await fits();
    await page.screenshot({ path: "scratch/mobile-" + width + ".png" });
    expect(
      await tabs.first().evaluate((e) => e.getBoundingClientRect().width),
    ).toBeGreaterThanOrEqual(44);
  }
  expect(
    await page
      .locator(".desk-group")
      .evaluateAll(
        (a) =>
          a[1].getBoundingClientRect().left > a[0].getBoundingClientRect().left,
      ),
  ).toBe(true);
  const clock = await page.locator(".mini-clock").boundingBox();
  const menu = await tabs.last().boundingBox();
  expect(menu!.x + menu!.width).toBeLessThanOrEqual(clock!.x);
  expect(Math.abs(menu!.y - clock!.y)).toBeLessThan(6);
  await go("system/settings");
  await page.getByRole("button", { name: /Mobil görünümü sıfırla/ }).click();
  await expect(tabs).toHaveCount(5);
  await expect(page.getByRole("slider", { name: "Arayüz ölçeği" })).toHaveValue("100");
});

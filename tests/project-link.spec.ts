import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

async function startProject(page: import("@playwright/test").Page, width: number) {
  await page.setViewportSize({ width, height: 850 });
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (const name of ["İleri", "İleri"]) await page.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  const advisor = page.locator(".g-advisor");
  await advisor.locator(".g-advisor-toggle").click();
  await advisor.locator(".btn-primary").click();
  await expect(page).toHaveURL(/#\/research\/\d+$/);
  return new URL(page.url()).hash.slice(1);
}

for (const width of [390, 1440]) {
  test("project deep link opens the named tab " + width, async ({ page }) => {
    const path = await startProject(page, width);
    const tab = (name: string) => page.getByRole("tab", { name, exact: true });
    await page.goto("/#" + path + "?tab=strengthen");
    await expect(tab("Güçlendir")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".graphic")).toHaveAttribute("data-screen", path);
    await page.goto("/#" + path + "?tab=publish");
    await expect(tab("Yayımla")).toHaveAttribute("aria-selected", "true");
    if (width === 390) {
      await page.goto("/#" + path + "?tab=file");
      await expect(tab("Dosya")).toHaveAttribute("aria-selected", "true");
    } else {
      // Desktop has no notebook tab: the query is ignored, the page stays.
      await page.goto("/#" + path + "?tab=notebook");
      await expect(tab("Yayımla")).toHaveAttribute("aria-selected", "true");
    }
  });
}

test("single-page sections show the sub-tab row with a breadcrumb", async ({ page }) => {
  await startProject(page, 1440);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/inbox");
  const row = page.locator(".g-tabs");
  await expect(row.getByRole("link", { name: "Gelen kutusu" })).toHaveAttribute("aria-current", "page");
  await expect(row.locator(".g-crumb")).toHaveText("Masa · Haberler › Gelen kutusu");
  await page.goto("/#/devices/market");
  await expect(row.getByRole("link", { name: "Bilimsel aletler" })).toHaveAttribute("aria-current", "page");
  await expect(row.getByRole("link")).toHaveCount(4);
  await expect(page.locator(".gm-page nav")).toHaveCount(0);
  for (const route of ["/inbox", "/devices/market", "/devices/workshop", "/staff"]) {
    await page.goto("/#" + route);
    await expect(page.locator(".g-desk")).toBeVisible();
    expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight), route).toBe(true);
  }
  // Short laptops and tablets: the inbox list and letter scroll inside the board.
  for (const [width, height] of [[1280, 720], [1024, 768], [820, 1180]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/#/inbox");
    await expect(page.locator(".g-desk")).toBeVisible();
    expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight), width + "x" + height).toBe(true);
  }
});

test("text interface scrolls a project deep link to its section", async ({ page }) => {
  await startInText(page);
  await page.goto("/#/research/proposals");
  await page.getByRole("button", { name: /Projeyi başlat/ }).first().click();
  await expect(page).toHaveURL(/#\/research\/\d+$/);
  const path = new URL(page.url()).hash.slice(1);
  await page.goto("/#/");
  await page.goto("/#" + path + "?tab=strengthen");
  await expect(page.locator("#research-strengthen")).toBeFocused();
});

import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("new things are a quiet dot that survives rotation and clears on visit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/#/");
  const menu = page.locator(".sidenav");
  await expect(menu.locator(".nav-group")).toHaveCount(6);
  await expect(menu.locator(".menu-symbol")).toHaveCount(
    await menu.locator("a").count(),
  );
  const colors = await menu
    .locator(".nav-label")
    .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).color));
  expect(new Set(colors).size).toBe(6);
  // Nothing waits for an answer in the first week: dots, no numbers.
  const proposal = 'a[href="#/research/proposals"] .nav-dot';
  const changes = 'a[href="#/changelog"] .nav-dot';
  await expect(page.locator(changes)).toBeVisible();
  await expect(page.locator(proposal)).toBeVisible();
  await expect(menu.getByRole("link", { name: "Teklifler · Yeni" })).toBeVisible();
  await expect(menu.locator(".nav-count")).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 812 });
  const more = page.locator('.tabbar a[href="#/more"]');
  await expect(more.locator(".badge")).toHaveCount(0);
  await more.click();
  await expect(page.locator(proposal)).toBeVisible();
  await page.locator(proposal).click();
  await more.click();
  await expect(page.locator(proposal)).toHaveCount(0);
  await page.locator(changes).click();
  await page.waitForURL("**/#/changelog");
  await page.reload();
  await page.setViewportSize({ width: 1360, height: 850 });
  await expect(menu).toBeVisible();
  await expect(page.locator(changes)).toHaveCount(0);
  await expect(page.locator(proposal)).toHaveCount(0);
});

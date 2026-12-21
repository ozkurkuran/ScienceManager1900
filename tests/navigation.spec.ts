import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
import { readFileSync } from "node:fs";
const releases = JSON.parse(readFileSync("apps/web/src/releases.json", "utf8"));

test("menu updates survive rotation, clear on visit and respect reduced motion", async ({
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
  const proposal = 'a[href="#/research/proposals"] .nav-count';
  const changes = 'a[href="#/changelog"] .nav-count';
  await expect(page.locator(changes)).toHaveText(
    String(releases[0].changes.length),
  );
  const initial = await page.locator(proposal).innerText();
  expect(Number(initial)).toBeGreaterThan(0);
  await expect(page.locator(proposal)).toHaveCSS(
    "animation-name",
    "menu-pulse",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(proposal)).toHaveCSS("animation-name", "none");
  await page.setViewportSize({ width: 375, height: 812 });
  const more = page.locator('.tabbar a[href="#/more"]');
  await expect(more.locator(".badge")).toBeVisible();
  await more.click();
  await expect(page.locator(proposal)).toHaveText(initial);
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

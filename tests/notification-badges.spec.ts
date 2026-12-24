import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";
import { readFileSync } from "node:fs";
const releases: { version: string }[] = JSON.parse(
  readFileSync("apps/web/src/releases.json", "utf8"),
);

test("graphic sub-tabs mark new topics with a dot until the tab is opened", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/#/");
  await page.evaluate(() => localStorage.setItem("sm1900.interface", "graphic"));
  await page.goto("/#/research");
  await page.reload();
  const tab = page.locator('.g-tabs a[href="#/research/proposals"]');
  const dot = tab.locator(".nav-dot");
  await expect(dot).toBeVisible();
  // Available topics are options, not decisions: no number.
  await expect(tab.locator(".nav-count")).toHaveCount(0);
  await tab.click();
  await expect(dot).toHaveCount(0);
  await page.locator('.g-tabs a[href="#/research"]').click();
  await page.reload();
  await expect(page.locator('.g-tabs a[href="#/research/proposals"] .nav-dot')).toHaveCount(0);
});

test("more than 20 updates offer one button that marks them all read", async ({ page }) => {
  await startInText(page);
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/#/");
  // An old "last seen" release leaves many release notes unread.
  await page.evaluate(
    (old) => localStorage.setItem("sm1900.seenRelease", old),
    releases[Math.min(40, releases.length - 1)].version,
  );
  await page.reload();
  const menu = page.locator(".sidenav");
  const markAll = menu.locator(".mark-all-read");
  await expect(markAll).toBeVisible();
  await expect(menu.locator(".nav-dot").first()).toBeVisible();
  await markAll.click();
  await expect(menu.locator(".nav-dot")).toHaveCount(0);
  await expect(markAll).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".sidenav .nav-dot")).toHaveCount(0);
});

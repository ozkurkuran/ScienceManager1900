import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";
import { readFileSync } from "node:fs";
const releases: { version: string }[] = JSON.parse(
  readFileSync("apps/web/src/releases.json", "utf8"),
);

test("graphic sub-tabs count unread updates until the tab is opened", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/#/");
  await page.evaluate(() => localStorage.setItem("sm1900.interface", "graphic"));
  await page.goto("/#/research");
  await page.reload();
  const tab = page.locator('.g-tabs a[href="#/research/proposals"]');
  const counter = tab.locator(".g-tab-count");
  await expect(counter).toBeVisible();
  expect(Number((await counter.innerText()).replace("+", ""))).toBeGreaterThan(0);
  await tab.click();
  await expect(counter).toHaveCount(0);
  await page.locator('.g-tabs a[href="#/research"]').click();
  await page.reload();
  await expect(page.locator('.g-tabs a[href="#/research/proposals"] .g-tab-count')).toHaveCount(0);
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
  await expect(menu.locator(".nav-count").first()).toBeVisible();
  await markAll.click();
  await expect(menu.locator(".nav-count")).toHaveCount(0);
  await expect(markAll).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".sidenav .nav-count")).toHaveCount(0);
});

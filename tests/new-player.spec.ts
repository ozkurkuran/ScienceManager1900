import { test, expect } from "@playwright/test";
import { quickStart } from "./interface-mode";

test("a new player starts at the career wizard with no field chosen", async ({ page }) => {
  await page.goto("/play");
  await expect(page).toHaveURL(/#\/new$/);
  await expect(page.locator(".g-career")).toBeVisible();
  const quick = page.getByRole("button", { name: /Hızlı başlangıç · hemen oyna/ });
  await expect(quick).toBeDisabled();
  await expect(page.getByRole("button", { name: "Ana menü" })).toHaveCount(0);
  // The placeholder career cannot be reached around the wizard, also after a reload.
  await page.goto("/play#/start");
  await expect(page).toHaveURL(/#\/new$/);
  await page.reload();
  await expect(page.locator(".g-career")).toBeVisible();
});

test("the chosen field starts the career, and the next visit resumes it", async ({ page }) => {
  await page.goto("/play");
  await quickStart(page, "Biyoloji");
  await expect(page.locator(".observatory")).toBeVisible();
  await page.goto("/play");
  await expect(page.locator(".observatory")).toBeVisible();
  await expect(page).not.toHaveURL(/#\/new$/);
});

test("a new player can reach saved careers to load one", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("button", { name: "Kayıt yükle" }).click();
  await expect(page).toHaveURL(/#\/system$/);
});

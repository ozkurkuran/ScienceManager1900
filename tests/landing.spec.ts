import { test, expect } from "@playwright/test";
import { quickStart, startInText } from "./interface-mode";

test.describe("landing page at /", () => {
  test("Turkish visitors see the Turkish landing with a link to /play", async ({ browser }) => {
    const context = await browser.newContext({ locale: "tr-TR" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("1900’de bir oda kirala.");
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    const play = page.getByRole("link", { name: /Oyuna başla/ }).first();
    await expect(play).toHaveAttribute("href", "/play");
    // No save yet: no resume button.
    await expect(page.getByRole("link", { name: "Kaldığın yerden devam et" })).toHaveCount(0);
    await context.close();
  });

  test("other visitors see English and can switch language", async ({ browser }) => {
    const context = await browser.newContext({ locale: "en-US", timezoneId: "Europe/Berlin" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rent a room in 1900.");
    await page.getByRole("button", { name: "TR" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("1900’de bir oda kirala.");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("1900’de bir oda kirala.");
    await context.close();
  });

  test("section links on the landing stay on the landing after reload", async ({ page }) => {
    await page.goto("/#dallar");
    await expect(page).toHaveURL(/\/#dallar$/);
    await expect(page.locator("#dallar")).toBeInViewport();
    await page.reload();
    await expect(page.locator("#dallar")).toBeInViewport();
  });

  test("old game links in the hash open the game", async ({ page }) => {
    await page.goto("/#/");
    await expect(page.getByRole("button", { name: "Haftayı bitir" })).toBeVisible();
    await expect(page.locator(".lp")).toHaveCount(0);
  });

  test("room links on / open the game", async ({ page }) => {
    await startInText(page);
    await page.goto("/?room=landing" + Date.now());
    await expect(page.getByText("Projeyi başlat").first()).toBeVisible();
    await expect(page.locator(".lp")).toHaveCount(0);
  });

  test("/play opens the game, and a played game shows the resume button", async ({ page }) => {
    await page.goto("/play");
    await quickStart(page);
    await page.goto("/play#/");
    await expect(page.getByRole("button", { name: "Haftayı bitir" })).toBeVisible();
    const date = page.locator(".g-date");
    const before = await date.textContent();
    await page.getByRole("button", { name: "Haftayı bitir" }).click();
    await expect(date).not.toHaveText(before!);
    const savedDate = await date.textContent();
    await page.goto("/");
    const resume = page.getByRole("main").getByRole("link", { name: /Kaldığın yerden devam et|Continue where you left off/ }).first();
    await resume.click();
    await expect(page).toHaveURL(/\/play$/);
    await expect(date).toHaveText(savedDate!);
  });

  test("production landing waits to download and cache the game until play", async ({ page }) => {
    const gameRequests: string[] = [];
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (/\/(?:App-|worker-|sw\.js$)/.test(path)) gameRequests.push(path);
    });

    await page.goto("http://127.0.0.1:4173/");
    await expect(page.locator(".lp h1")).toBeVisible();
    const hero = page.locator(".lp-hero-img");
    await expect(hero).toBeVisible();
    await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    expect(gameRequests).toEqual([]);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);

    await page.locator(".lp-hero a[href='/play']").click();
    await expect(page).toHaveURL(/\/play#\/new$/);
    await expect(page.locator(".g-career")).toBeVisible();
    expect(gameRequests.some((path) => path.startsWith("/assets/App-"))).toBe(true);
  });

  test("the page years follow the career, and the Future lab is labelled apart", async ({ browser }) => {
    const context = await browser.newContext({ locale: "en-US", timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".lp-clock")).toContainText("1900");
    await page.getByRole("button", { name: "2041 · Future lab" }).click();
    await expect(page.locator(".lp-era-year")).toHaveText("2041 · Future lab");
    // Lazy images can still lengthen the page, so scroll again until the year settles.
    await expect(async () => {
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator(".lp-clock")).toContainText("2026", { timeout: 500 });
    }).toPass();
    await expect(page.locator(".lp-end")).toContainText("Career 1900–2026 · Future lab 2027–2100");
    await context.close();
  });

  test("switching language updates the head without duplicating its tags", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "TR" }).click();
    await expect(page).toHaveTitle("ScienceManager1900 · Bilim ve laboratuvar yönetimi oyunu");
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^1900’de/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await page.goto("/play");
    await expect(page).toHaveTitle("ScienceManager1900");
  });

  test("the landing has no horizontal overflow on a phone", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 780 }, locale: "tr-TR" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    expect(scroll).toBeLessThanOrEqual(inner);
    await context.close();
  });
});

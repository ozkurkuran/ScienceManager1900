import { test, expect } from "@playwright/test";
test("production offline reload", async ({ page, context }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto("http://127.0.0.1:4173/play#/research/proposals");
  await page.getByRole("button", { name: "Projeyi başlat" }).first().click();
  await expect(page).toHaveURL(/#\/research\/\d+/);
  await page.getByRole("button", { name: "Haftayı bitir" }).click();
  await expect(page.getByText(/^3 ölçüm/).first()).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/^3 ölçüm/).first()).toBeVisible();
  await page.getByRole("button", { name: "Haftayı bitir" }).click();
  await expect(page.getByText(/^4 ölçüm/).first()).toBeVisible();
});
test("a new release reaches a page already controlled by the service worker", async ({
  page,
}) => {
  const { readFileSync, writeFileSync } = await import("node:fs");
  const file = "apps/web/dist/index.html";
  const original = readFileSync(file, "utf8");
  await page.goto("http://127.0.0.1:4173/play#/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(
    true,
  );
  try {
    writeFileSync(
      file,
      original.replace(
        "<head>",
        '<head><meta name="release-probe" content="next">',
      ),
    );
    await page.reload();
    await expect(page.locator('meta[name="release-probe"]')).toHaveCount(1);
  } finally {
    writeFileSync(file, original);
  }
  const caches = await page.evaluate(async () =>
    (await window.caches.keys()).filter((k) => k.startsWith("sm-")),
  );
  expect(caches).toHaveLength(1);
});

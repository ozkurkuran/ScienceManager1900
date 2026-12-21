import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

// Run the reference tag and the candidate in separate worktrees on the two ports.
const [
  reference = "http://127.0.0.1:5277",
  candidate = "http://127.0.0.1:5276",
  out = "scratch/ui-regression",
] = process.argv.slice(2);
const routes = [
  "/",
  "/research",
  "/inbox",
  "/staff",
  "/labs",
  "/finance",
  "/campus",
  "/devices/market",
  "/publications",
];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const width of [1440, 390]) {
    const height = width === 390 ? 844 : 900;
    const pages = await Promise.all(
      [reference, candidate].map(async (base, i) => {
        const page = await browser.newPage({
          viewport: { width, height },
          reducedMotion: "reduce",
        });
        await page.goto(base + "/#/new");
        await page.getByRole("radio", { name: "Fizik", exact: true }).check();
        if (i) await page.locator(".mode-prompt button").first().click();
        for (let n = 0; n < 2; n++)
          await page.getByRole("button", { name: "İleri" }).click();
        await page.getByRole("button", { name: "Kariyeri başlat" }).click();
        await page.locator(".app").waitFor();
        return page;
      }),
    );
    for (const route of routes) {
      const images = await Promise.all(
        pages.map(async (page, i) => {
          await page.goto([reference, candidate][i] + "/#" + route);
          await page.locator('[data-screen="' + route + '"]').waitFor();
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(200);
          return (
            await page.screenshot({
              animations: "disabled",
              path:
                out +
                "/" +
                (i ? "text" : "v040") +
                "-" +
                width +
                route.replaceAll("/", "-") +
                ".png",
            })
          ).toString("base64");
        }),
      );
      // The requested switch, language picker, version and notification badges are in the chrome.
      const diff = await pages[0].evaluate(
        async ({ images, width, height }) => {
          const x = width === 390 ? 0 : 248,
            y = width === 390 ? 119 : 72,
            h = width === 390 ? 656 : height - y;
          const pixels = await Promise.all(
            images.map(async (data) => {
              const img = new Image();
              img.src = "data:image/png;base64," + data;
              await img.decode();
              const c = document.createElement("canvas");
              c.width = width;
              c.height = height;
              const ctx = c.getContext("2d");
              ctx.drawImage(img, 0, 0);
              return ctx.getImageData(x, y, width - x, h).data;
            }),
          );
          let count = 0;
          for (let i = 0; i < pixels[0].length; i += 4)
            if (
              [0, 1, 2].some(
                (k) => Math.abs(pixels[0][i + k] - pixels[1][i + k]) > 16,
              )
            )
              count++;
          return count;
        },
        { images, width, height },
      );
      results.push({ width, route, diff });
    }
    for (const p of pages) await p.close();
  }
  writeFileSync(out + "/comparison.json", JSON.stringify(results, null, 2));
  console.table(results);
  assert.ok(
    results.every((item) => item.diff === 0),
    "Text content changed",
  );
} finally {
  await browser.close();
}

import { expect, test } from "@playwright/test";
import { startInText } from "./interface-mode";

test.use({ baseURL: "http://127.0.0.1:4173" });
const settings = "/play#/system/settings";

test("standalone launch manifest and offline icons", async ({
  page,
  context,
}) => {
  await page.goto(settings);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  const manifest = await page.evaluate(async () => {
    const url = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]',
    )!.href;
    const data = await (await fetch(url)).json();
    for (const icon of data.icons) {
      const img = new Image();
      img.src = new URL(icon.src, url).href;
      await img.decode();
      if (icon.sizes !== img.width + "x" + img.height) throw Error(icon.src);
    }
    return data;
  });
  expect(manifest).toMatchObject({
    display: "standalone",
    start_url: "../play#/start",
    scope: "../",
  });
});

test("install offer survives navigation and is consumed once", async ({
  page,
}) => {
  await page.goto("/play");
  await page.getByRole("combobox", { name: "Dil" }).first().waitFor();
  await page.evaluate(() => {
    const offer = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt: async () => {
          document.body.dataset.prompted = "yes";
        },
        userChoice: Promise.resolve({ outcome: "dismissed" }),
      },
    );
    window.dispatchEvent(offer);
    location.hash = "/system/settings";
  });
  const install = page.getByRole("button", { name: "Uygulama olarak yükle" });
  await install.click();
  await expect(page.locator("body")).toHaveAttribute("data-prompted", "yes");
  await install.click();
  await expect(page.getByText(/Tarayıcı menüsünde/)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(install).toHaveCount(0);
});

test("standalone window omits installation controls", async ({ page }) => {
  await page.addInitScript(() => {
    const media = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      media(query === "(display-mode: standalone)" ? "all" : query);
  });
  await page.goto(settings);
  await expect(
    page.getByText("Para birimi simgesi", { exact: false }).first(),
  ).toBeVisible();
  await expect(page.getByText("Uygulama olarak yükle")).toHaveCount(0);
});

for (const [width, path] of [
  [320, "/play#/new"],
  [375, "/play"],
  [1360, "/play"],
] as const) {
  test(`play options at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await startInText(page);
    await page.goto(path);
    const install = page.getByRole("button", { name: "Uygulama olarak yükle" });
    // A new player gets the wizard first, where the options sit below the fields.
    await install.scrollIntoViewIfNeeded();
    await expect(install).toBeInViewport();
    await expect(page.getByText(/Yüklemeden de tam ekran/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Tam ekran oyna" }).click();
    await expect(
      page.getByRole("button", { name: "Tam ekrandan çık" }),
    ).toBeVisible();
    expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    await page.getByRole("button", { name: "Tam ekrandan çık" }).click();
    await page
      .getByRole("button", { name: "Oynama seçeneklerini gizle" })
      .click();
    await expect(install).toHaveCount(0);
    await page.goto(settings);
    await expect(install).toBeVisible();
  });
}

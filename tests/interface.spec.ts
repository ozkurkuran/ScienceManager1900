import { test, expect } from "@playwright/test";

for (const [width, headings, links] of [
  [1239, ["Sistem"], 7],
  // v1.42.0 added the annual report under Kariyer.
  [390, ["Para", "Bilim dünyası", "Kariyer", "Sistem"], 19],
] as const) {
  test(`graphic menu lists only what the dock hides at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/#/");
    await page.locator(".mode-prompt").getByRole("button", { name: "Grafik" }).click();

    const desk = page.getByRole("navigation", { name: "Çalışma masası" });
    const toggle = desk.getByRole("button", { name: "Menü" });
    const menu = desk.locator("#graphic-menu");
    await toggle.click();
    await expect(menu.getByRole("heading").filter({ visible: true })).toHaveText([...headings]);
    await expect(menu.getByRole("link").filter({ visible: true })).toHaveCount(links);
    await expect(menu.getByRole("link").filter({ visible: true }).first()).toBeFocused();
    await expect(menu.getByRole("link", { name: "Araştırma merkezi" })).toHaveCount(0);
    if (width === 390) await expect(menu.locator('a[href="#/reports"]')).toBeVisible();
    const icon = menu.getByRole("link", { name: "Ayarlar" }).locator("svg");
    await expect(icon).toHaveCSS("color", "rgb(186, 201, 220)");
    await expect(desk.locator(':scope > a[href="#/research"] svg')).toHaveCSS(
      "color",
      "rgb(117, 223, 206)",
    );
    expect(await menu.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(toggle).toBeFocused();
    await toggle.click();
    await menu.getByRole("link", { name: "Ayarlar" }).click();
    await expect(page).toHaveURL(/#\/system\/settings$/);
    await expect(page.getByRole("link", { name: /Kaynak kodu/ })).toHaveAttribute(
      "href",
      "https://github.com/ozkurkuran/ScienceManager1900",
    );
    await expect(menu).toHaveCount(0);
  });
}

test("career setup starts below the header and fills a tall viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1239, height: 1260 });
  await page.goto("/#/new");
  const setup = page.locator(".setup");
  const panel = setup.locator(".setup-panel");
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.y).toBeLessThan(80);
  const textStage = (await setup.boundingBox())!;
  expect(textStage.y + textStage.height).toBeGreaterThanOrEqual(1260);

  await panel.getByRole("button", { name: "Grafik" }).click();
  // Grafik draws its own full-screen flow: no game dock, the step panel fills the height.
  const flow = page.locator(".graphic.g-career");
  await expect(flow).toBeVisible();
  await expect(page.locator(".g-desk")).toHaveCount(0);
  const steps = flow.locator(".gc-panel");
  const stage = (await steps.boundingBox())!;
  expect(stage.y).toBeLessThan(80);
  expect(stage.y + stage.height).toBeGreaterThanOrEqual(1260);
  await steps.getByRole("radio", { name: "Fizik", exact: true }).check();
  await steps.getByRole("button", { name: "İleri" }).click();
  expect((await steps.boundingBox())!.y).toBeLessThan(80);
  await expect(flow.getByRole("heading", { name: "Kurumun ve dünyan" })).toBeVisible();

  const lab = "Çamlıca Araştırma Merkezi";
  const founder = "Ö".repeat(40);
  await page.locator("#lab-name").fill(lab);
  await page.locator("#founder-name").fill(founder);
  const scene = flow.locator(".gc-scene-2");
  const plate = scene.getByRole("figure", { name: "Kapı levhası" });
  await expect(plate).toContainText(lab);
  await expect(plate).toContainText(founder);

  for (const { width, height } of [
    { width: 1239, height: 1260 },
    { width: 940, height: 600 },
  ]) {
    await page.setViewportSize({ width, height });
    const bounds = (await scene.boundingBox())!;
    const facade = (await scene.getByRole("img").boundingBox())!;
    const sign = (await plate.boundingBox())!;
    const note = (await scene.locator(".gc-note").boundingBox())!;
    expect(sign.x).toBeGreaterThanOrEqual(bounds.x);
    expect(sign.x + sign.width).toBeLessThanOrEqual(bounds.x + bounds.width);
    expect(sign.y).toBeGreaterThanOrEqual(facade.y + facade.height);
    expect(sign.y + sign.height).toBeLessThanOrEqual(note.y);
    expect(note.y + note.height).toBeLessThanOrEqual(height);
  }
});

test("clicking the device sprite and holding the week button give visible feedback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/");
  await page.locator(".mode-prompt").getByRole("button", { name: "Grafik" }).click();
  const room = page.locator(".observatory");
  const pin = room.locator('.v4-pin[data-kind="device"]').first();
  await pin.click();
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".device-panel")).toBeVisible();

  const date = page.locator(".g-date");
  const before = await date.textContent();
  const week = page.getByRole("button", { name: "Haftayı bitir", exact: true });
  await week.hover();
  await page.mouse.down();
  await expect(week).toHaveCSS("filter", "brightness(0.84)");
  await page.mouse.up();
  await expect(date).not.toHaveText(before!);
});

for (const width of [1360, 390])
  test(
    "switch interfaces and keep device layout " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#/new");
      await page.getByRole("radio", { name: "Serbest oyun" }).check();
      await page.getByRole("radio", { name: "Fizik", exact: true }).check();
      for (let i = 0; i < 2; i++)
        await page.getByRole("button", { name: "İleri" }).click();
      await page.getByRole("button", { name: "Kariyeri başlat" }).click();
      const choice = page.locator(".interface-choice.mini").first();
      await expect(choice.getByText("Metin")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await choice.getByText("Grafik").click();
      const desk = page.locator(".scene-desk");
      await expect(desk.locator(".legend-keys")).toContainText("Çevresel etki alanı · Manyetik alan");
      const pin = desk.locator('.v4-pin[data-kind="device"]').first();
      await pin.press("Enter");
      await expect(desk.locator(".device-panel")).toBeVisible();
      await expect(pin).toHaveAttribute("aria-pressed", "true");
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await choice.getByText("Metin").click();
      await expect(desk).toHaveCount(0);
      await choice.getByText("Grafik").click();
      await expect(desk.locator('.v4-pin[data-kind="device"]').first()).toHaveAttribute("aria-pressed", "true");
      await page.reload();
      await expect(desk.locator('.v4-pin[data-kind="device"]').first()).toBeVisible();
      await page.locator('.g-desk > a[href="#/research"]').click();
      await expect(page).toHaveURL(/#\/research$/);
    },
  );

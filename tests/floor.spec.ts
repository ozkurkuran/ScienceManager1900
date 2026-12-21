import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });
test("tablet crew orders and desk persistence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/");
  // Since v1.40.0 the Grafik home shows the 3D diorama; the crew lives on the lab page.
  await page.goto("/#/labs");
  const room = page.locator(".split-lab .card-scene");
  const person = room.locator(".lab-person").first();
  await person.hover();
  await expect(room.getByRole("tooltip")).toBeVisible();
  await person.tap();
  await expect(person).toHaveAttribute("aria-pressed", "true");
  await expect(person.locator(".lab-person-hit")).toHaveCSS("stroke", "rgb(226, 184, 102)");
  await room.getByRole("button", { name: "Masa yerleştir" }).tap();
  await room.locator(".cell-target").last().tap();
  await expect(room.locator(".lab-person-card")).toContainText("Masam");
  await page.reload();
  await room.locator(".lab-roster button").first().tap();
  await expect(room.locator(".lab-person-card")).toContainText("Masam");
  await room.locator(".legend button").first().tap();
  await room.locator(".lab-offers button").first().tap();
  await expect(room.locator(".lab-person-card")).toContainText("Ekip verimine");
  await page.keyboard.press("Escape");
  await expect(room.locator(".lab-person-card")).toHaveCount(0);
});
test("idle visits, speech and animated tile orders", async ({ page }) => {
  await page.goto("/#/");
  // Since v1.40.0 the Grafik home shows the 3D diorama; the crew lives on the lab page.
  await page.goto("/#/labs");
  const room = page.locator(".split-lab .card-scene");
  await expect(room.locator(".lab-speech")).toBeVisible({ timeout: 12000 });
  const person = room.locator(".lab-person").first();
  const from = await person.getAttribute("transform");
  await room.locator(".lab-roster button").first().tap();
  await room.locator(".cell-target").last().tap();
  await expect(person).not.toHaveAttribute("transform", from!);
  await expect(person).not.toHaveAttribute("aria-label", /Yürüyor/);
});

test("the Grafik layout plan is 3D and still moves instruments", async ({ page }) => {
  await page.goto("/#/");
  await page.goto("/#/labs");
  const room = page.locator(".split-lab .card-scene");
  await expect(room.locator(".lab-3d canvas")).toHaveAttribute("data-ready", "true");
  await expect(room.locator("canvas.pixel-canvas")).toHaveCount(0);
  await room.locator(".legend button").first().tap();
  const device = room.locator(".pixel-overlay .cell[aria-pressed=true]");
  const from = await device.getAttribute("transform");
  await room.locator(".cell-target").last().tap();
  await expect(device).not.toHaveAttribute("transform", from!);
});

import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));
test("phone profiles and persisted reading preferences", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 });
  for (const [path, detail] of [
    ["staff", "Karakter puanı"],
    ["devices/market", "Kalibrasyon"],
  ]) {
    await page.goto("/#/" + path);
    if (path === "devices/market") {
      await page.locator(".market-card").first().click();
      await page.locator(".market-tabs").getByText("Teknik", {exact:true}).click();
    }
    const profile = page
      .locator(
        path === "staff" ? ".candidate details.profile" : ".market-panel details.profile",
      )
      .first();
    if (path === "staff") await profile.locator("summary").click();
    await expect(profile).toContainText(detail);
    await expect(profile.locator("meter").first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
  await page.goto("/#/system/settings");
  for (const [label, value] of [
    ["Para birimi", "€"],
    ["Makale ve", "short"],
    ["Ana ekranda", "urgent"],
    ["Bilim bülteni", "off"],
  ]) {
    await page
      .getByRole("combobox", { name: new RegExp(label) })
      .selectOption(value);
  }
  await page.reload();
  await expect(page.getByRole("combobox", { name: /Para birimi/ })).toHaveValue(
    "€",
  );
  await page.goto("/#/");
  await expect(page.locator("body")).toContainText("€");
  await expect(page.locator("body")).not.toContainText("Bilim bülteni");
});

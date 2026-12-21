import { test, expect } from "@playwright/test";
test("a specialist unlocks a radio project with shared access", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/#/new");
  await page.locator(".mode-prompt button").nth(1).click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++)
    await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".observatory").waitFor();
  await page.goto("/#/staff");
  await page.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  const archive = page.locator("#g-staff-panel-archive");
  await archive.getByLabel("Ad ara").fill("Lee de Forest");
  await archive.locator(".g-archive-card").first().click();
  await archive.getByRole("button", { name: "İşe al · Lee de Forest" }).click();
  await page.goto("/#/campus");
  await expect(page.getByText(/Uzmanlık kanatları/).first()).toBeVisible();
  await page.getByText("Dönemin tesis birimleri").click();
  await expect(page.getByText(/Radyo gözlem istasyonu.*Kanat maliyeti/)).toBeVisible();
  await page.goto("/#/research/new");
  await page.locator("#new-q").selectOption("920");
  await expect(page.locator("[data-research-route]")).toContainText(
    "Radyo gözlem istasyonu",
  );
  await expect(page.locator("[data-research-route]")).toContainText("3 hafta bekleme");
  await page.locator(".g-newres-start").click();
  await expect(page).toHaveURL(/research\/920$/);
  await page.reload();
  await expect(page.getByText(/Uzak telgraf/).first()).toBeVisible();
});

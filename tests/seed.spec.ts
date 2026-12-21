import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

test("the setup explains the default and lets players choose a random world", async ({
  page,
}) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  const seed = page.getByLabel("Dünya tohumu");
  await expect(seed).toHaveValue("1900");
  await expect(seed).toHaveAccessibleDescription(/1900 değerini bırakıp/);
  await page.getByRole("button", { name: "Rastgele bir dünya seç" }).click();
  await expect(seed).toHaveValue(/^[a-f0-9]{8}$/);
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Kariyeri başlat" }),
  ).toBeEnabled();
});

test("players name their laboratory and themselves", async ({ page }) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Kimya", exact: true }).check();
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByLabel("Laboratuvarının adı").fill("Ege Laboratuvarı");
  await page.getByLabel("Senin adın").fill("Deniz Yılmaz");
  await page.getByRole("button", { name: "İleri", exact: true }).click();
  await expect(page.getByText("Ege Laboratuvarı")).toBeVisible();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.getByText("Ege Laboratuvarı").first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("Ege Laboratuvarı").first()).toBeVisible();
  await page.goto("/#/staff");
  await expect(page.getByText("Deniz Yılmaz").first()).toBeVisible();
});

import type { Page } from "@playwright/test";

export async function startInText(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem("sm1900.interface") === null)
      localStorage.setItem("sm1900.interface", "text");
  });
}

export async function chooseInterface(page: Page, name: "Metin" | "Grafik") {
  await page.goto("/#/system/settings");
  await page.locator(".interface-choice").getByRole("button", { name, exact: true }).click();
}

/** A first visit to /play opens the graphic career wizard; take the quickest way through it. */
export async function quickStart(page: Page, field = "Fizik") {
  await page.getByRole("radio", { name: field, exact: true }).check();
  await page.getByRole("button", { name: /^(Hızlı başla|Hızlı başlangıç · hemen oyna)$/ }).click();
  await page.waitForURL(/#\/first-paper$/);
}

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

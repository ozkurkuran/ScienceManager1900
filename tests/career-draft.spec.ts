import { expect, test } from "@playwright/test";

// A new release reloads the page once (service worker takeover). The wizard
// must not fall back to its first step and lose what the player entered.
for (const shell of ["text", "graphic"] as const) {
  test(`new-career wizard keeps its step and names across a reload in the ${shell} shell`, async ({ page }) => {
    await page.addInitScript((ui) => {
      localStorage.lang = "tr";
      localStorage.setItem("sm1900.interface", ui);
    }, shell);
    await page.goto("/#/new");
    await page.locator('input[value="free"]').check();
    await page.locator('input[name="field"]').nth(1).check();
    const next = page.locator(shell === "text" ? ".wizard-nav .btn-primary" : ".gc-foot .gc-primary");
    await next.click();
    await page.locator("#lab-name").fill("Deneme Laboratuvarı");
    await page.locator("#founder-name").fill("Deniz Öztürk");

    await page.reload();

    await expect(page.locator("#lab-name")).toHaveValue("Deneme Laboratuvarı");
    await expect(page.locator("#founder-name")).toHaveValue("Deniz Öztürk");
    await next.click();
    await expect(page.getByText("Deneme Laboratuvarı", { exact: true }).first()).toBeVisible();
    await page.locator(shell === "text" ? ".wizard-nav .btn-end" : ".gc-seal-btn").click();
    await expect(page).not.toHaveURL(/#\/new$/);

    // Starting the career clears the draft: the next wizard begins afresh.
    await page.goto("/#/new");
    await expect(page.locator('input[name="field"]:checked')).toHaveCount(0);
  });
}

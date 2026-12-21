import { readFile } from "node:fs/promises";
import { startInText } from "./interface-mode";
import { expect, test } from "@playwright/test";
import type { Lang } from "../apps/web/src/i18n";

const firstNames = {
  tr: ["Gümüşdere Laboratuvarı", "Leyla Sönmez"],
  en: ["Alderbrook Laboratory", "Edith Palmer"],
  de: ["Labor am Lindenhof", "Lotte Weber"],
  fr: ["Laboratoire des Tilleuls", "Élise Marceau"],
  es: ["Laboratorio del Olivar", "Inés Salvatierra"],
  nl: ["Laboratorium aan de IJssel", "Johanna van Vliet"],
  it: ["Laboratorio del Glicine", "Lucia Bellini"],
} satisfies Record<Lang, [string, string]>;

for (const [lang, [lab, founder]] of Object.entries(firstNames)) {
  test(`new career uses localized names in ${lang}`, async ({ page }) => {
    await startInText(page);
    await page.addInitScript((language) => {
      localStorage.lang = language;
      Math.random = () => 0;
    }, lang);
    await page.goto("/#/new");
    await page.locator('input[value="free"]').check();
    await page.locator('input[name="field"]').first().check();
    const next = page.locator(".wizard-nav .btn-primary");
    await next.click();
    const labInput = page.locator("#lab-name");
    const founderInput = page.locator("#founder-name");
    await expect(labInput).toHaveAttribute("placeholder", lab);
    await expect(founderInput).toHaveAttribute("placeholder", founder);
    const customFounder = lang === "tr" ? "Deniz Öztürk" : "";
    if (customFounder) await founderInput.fill(customFounder);
    await next.click();
    await expect(page.getByText(lab, { exact: true })).toBeVisible();
    await expect(
      page.getByText(customFounder || founder, { exact: true }),
    ).toBeVisible();
    await page.locator(".wizard-nav .btn-end").click();
    await expect(
      page.locator("header").getByText(lab, { exact: true }).first(),
    ).toBeVisible();
    await page.goto("/#/system");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("button").filter({ hasText: "JSON" }).click(),
    ]);
    const saved = JSON.parse(await readFile(await download.path(), "utf8"));
    expect(saved.identity).toEqual({ lab, founder: customFounder || founder });
  });
}

for (const shell of ["text", "graphic"] as const) {
  test(`suggests another founder and lab name in the ${shell} wizard`, async ({ page }) => {
    await page.addInitScript((ui) => {
      localStorage.lang = "tr";
      localStorage.setItem("sm1900.interface", ui);
    }, shell);
    await page.goto("/#/new");
    const founderInput = page.locator("#founder-name");
    const labInput = page.locator("#lab-name");
    await page.locator('input[value="free"]').check();
    await page.locator('input[name="field"]').first().check();
    await page.locator(shell === "text" ? ".wizard-nav .btn-primary" : ".gc-foot .gc-primary").click();
    await expect(founderInput).toBeVisible();
    const suggest = page.getByRole("button", { name: "Başka ad öner" });
    await expect(suggest).toHaveCount(2);
    const before = await founderInput.getAttribute("placeholder");
    await suggest.nth(1).click();
    const founder = await founderInput.inputValue();
    expect(founder).toMatch(/^\S+ \S+/);
    expect(founder).not.toBe(before);
    await suggest.nth(1).click();
    await expect(founderInput).not.toHaveValue(founder);
    await suggest.nth(0).click();
    await expect(labInput).not.toHaveValue("");
  });
}

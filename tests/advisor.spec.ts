import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test("graphic advisor and journal comparison " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/#/new");
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Fizik", exact: true }).check();
    for (const name of ["İleri", "İleri"])
      await page.getByRole("button", { name, exact: true }).click();
    // Grafik seals the charter: "Mühürle ve kariyeri başlat".
    await page.getByRole("button", { name: "Kariyeri başlat" }).click();
    const advisor = page.locator(".g-advisor");
    const toggle = advisor.locator(".g-advisor-toggle");
    await toggle.click();
    await expect(toggle).toContainText("Dr. Bilge");
    await toggle.click();
    await page.reload();
    await expect(toggle).toContainText("Ne yapmalıyım?");
    await toggle.click();
    await expect(advisor.locator("p")).toBeVisible();
    const act = advisor.locator(".btn-primary");
    await act.click();
    await expect(advisor).toContainText("Ölçüm topla");
    await expect(page.locator(".g-rail")).toHaveCount(0);
    const tab = (name: string) => page.getByRole("tab", { name, exact: true });
    if (width === 390) {
      await expect(tab("Defter")).toHaveAttribute("aria-selected", "true");
      await expect(page.getByRole("tab")).toHaveCount(5);
      await tab("Dosya").click();
      await expect(
        page.getByRole("heading", { name: /Ekip ve cihaz/ }),
      ).toBeVisible();
    } else {
      await expect(tab("Kararlar")).toHaveAttribute("aria-selected", "true");
      const file = page.locator(".project-file-cards button").first();
      await file.click();
      await expect(
        page.getByRole("dialog", { name: "Proje dosyası" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(file).toBeFocused();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight),
      ).toBeLessThanOrEqual(850);
    }
    await tab("Kararlar").click();
    await expect(
      page.getByRole("button", { name: "Kör sınama" }),
    ).toBeEnabled();
    await tab("Güçlendir").click();
    await expect(
      page.getByRole("button", { name: /Araştırmayı duraklat/ }),
    ).toBeVisible();
    await expect(act).toHaveText("Sıradaki sonuca kadar ilerle");
    await expect(advisor.locator(".research-timing")).toContainText("yaklaşık");
    await page.getByRole("button", { name: "Haftayı bitir", exact: true }).first().click();
    // Grafik shows the week summary as a popover under the top bar.
    const report = page.locator("#g-week-summary");
    await expect(report).toContainText("Nakit");
    await expect(report).toContainText(/birikmiş emek .*→.*kişi-hafta|yeni ölçüm/);
    await page.keyboard.press("Escape");
    await expect(report).toHaveCount(0);
    const compare = advisor.getByText("Dergileri karşılaştır");
    for (let i = 0; i < 20 && !(await compare.isVisible()); i++) {
      await act.click();
      await expect(page.locator(".g-end")).not.toHaveAttribute("aria-busy", "true");
      if (await report.count()) await page.keyboard.press("Escape");
    }
    await expect(compare).toBeVisible();
    await tab("Kararlar").click();
    await expect(
      page.getByRole("button", { name: "Kör sınama" }),
    ).toBeDisabled();
    await expect(page.getByText("İlk ölçüm alındı").first()).toBeVisible();
    await page.goto("/#/");
    await page
      .locator(".scene-project")
      .getByText("Dergileri karşılaştır")
      .click();
    await expect(page.locator("#journal-options")).toBeFocused();
    await compare.click();
    await expect(page.locator("#journal-options")).toBeFocused();
    const annales = page.getByRole("article", { name: "Annales Polaris" });
    const explanation = annales.locator("summary");
    await expect(explanation).toContainText("Önce revizyon gerekir");
    await explanation.focus();
    await page.keyboard.press("Enter");
    await expect(annales.getByText("Dr. Bilge", { exact: true })).toBeVisible();
    await expect(annales.getByText(/ilk inceleme revizyonla sonuçlanır/)).toBeVisible();
    await expect(annales.getByText(/Bütün ölçümler aynı gruptan/)).toBeVisible();
    await explanation.click();
    const choices = page.locator(".journal-options button");
    await expect(choices).toHaveCount(3);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await choices.nth(1).click();
    await expect(advisor).toContainText("Hakem kararını bekle");
    await expect(choices).toHaveCount(0);
  });
}

test("plant community review explains why five readings still carry higher risk", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/new");
  const click = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" }).first().click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Biyoloji", exact: true }).check();
  await click("İleri");
  await page.getByLabel("Dünya tohumu").fill("1900");
  await click("İleri");
  await click(/Kariyeri başlat/i);
  await page.goto("/#/research/new/3");
  await click("Projeyi başlat");

  const clock = page.locator(".g-top .g-date");
  for (let i = 0; i < 27; i++) {
    const date = await clock.innerText();
    await click(/Haftayı bitir/);
    await expect(clock).not.toHaveText(date);
  }

  const publish = page.getByRole("tab", { name: "Yayımla" });
  await publish.click();
  const nova = page.getByRole("article", { name: "Nova Acta" });
  await expect(nova.getByText("5 / 3", { exact: true })).toBeVisible();
  await nova.getByText("Ret riski yüksek", { exact: true }).click();
  await expect(nova.getByText(/Bütün ölçümler aynı gruptan/)).toBeVisible();
  await expect(nova.getByText(/ortak ölçüm iste/)).toBeVisible();

  await page.getByRole("tab", { name: "Güçlendir" }).click();
  await click(/ortak ölçüm iste/i);
  await publish.click();
  await expect(nova.getByText("Ret riski düşük", { exact: true })).toBeVisible();
  await expect(nova.getByText(/2 bağımsız gruba/)).toBeVisible();
});

test("the advisor has a full introduction and a short localized name during play", async ({ page }) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let step = 0; step < 2; step++)
    await page.getByRole("button", { name: "İleri", exact: true }).click();
  await expect(page.locator(".gc-lead")).toContainText("Dr. Ece Bilge");
  await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
  await expect(page.locator(".gc-lead")).toContainText("Dr. Ece Sage");

  await page.goto("/#/goals");
  const mentor = page.locator(".mentor");
  await expect(mentor).toContainText("Dr. Sage");
  const languages = page.locator(".g-lang select");
  for (const [language, name] of [
    ["de", "Dr. Weise"], ["fr", "Dre Sage"], ["es", "Dra. Sabia"],
    ["nl", "dr. Wijze"], ["it", "Dott.ssa Saggia"], ["tr", "Dr. Bilge"],
  ]) {
    await languages.selectOption(language);
    await expect(mentor).toContainText(name);
  }
});

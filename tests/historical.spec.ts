import { test, expect } from "@playwright/test";
for (const width of [390, 1440])
  test("historical agenda and contracts " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/#/new");
    if (width === 1440)
      await page.locator(".mode-prompt button").nth(1).click();
    await page.getByRole("radio", { name: "Serbest oyun" }).check();
    await page.getByRole("radio", { name: "Kimya", exact: true }).check();
    const next = page
      .getByRole("button", { name: "İleri", exact: true })
      .first();
    await next.click();
    await next.click();
    await page.getByRole("button", { name: "Kariyeri başlat" }).click();
    const open = page.getByRole("button", { name: /Tarih gündemi/ }).first();
    await open.click();
    const dlg = page.locator(".career-modal");
    for (const q of [
      "Ne oldu?",
      "Kurumumu nasıl etkiliyor?",
      "Hangi seçeneklerim var?",
      "Kararımın sonuçları ne olacak?",
    ])
      await expect(dlg).toContainText(q);
    await dlg.getByLabel("Gündem seç").selectOption("COM");
    await dlg.getByRole("button", { name: "İthalat sözleşmesi yap" }).click();
    await expect(dlg).toContainText("Son karar");
    await dlg.getByLabel("Gündem seç").selectOption("JRN");
    await expect(dlg).toContainText("Nature");
    expect(
      await dlg.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBeTruthy();
    await page.keyboard.press("Escape");
    await open.click();
    await expect(dlg).toContainText("İthalat sözleşmesi yap");
  });

import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";

for (const width of [390, 1440, 1360, 375])
  test("guided first paper " + width, async ({ page }) => {
    // Up to 40 guided steps: on a busy machine this flow can outlast the default 60 s.
    test.slow();
    await page.setViewportSize({ width, height: 820 });
    if (width === 390 || width === 1360) await startInText(page);
    await page.goto("/#/new");
    await page.getByRole("radio", { name: width === 1360 ? "Biyoloji" : "Fizik", exact: true }).check();
    for (const name of ["İleri", "İleri"])
      await page.getByRole("button", { name, exact: true }).click();
    // Grafik names it "Mühürle ve kariyeri başlat".
    await page.getByRole("button", { name: "Kariyeri başlat" }).click();
    // Metin keeps the tooltip; Grafik (1440, 375) shows the single guide panel.
    const lesson = page.locator(".first-paper, .g-tour");
    const next = page.locator(".lesson-focus");
    await expect(lesson).toBeVisible();
    await expect(page.locator("nav").first()).toBeVisible();
    const locked = page.locator("button[inert]").first();
    await expect(locked).toBeAttached();
    await locked.dispatchEvent("click");
    await page.locator("body").dispatchEvent("keydown", { key: "Enter" });
    await expect(page.locator(".week-report")).toHaveCount(0);
    await next.click();
    await expect(page).toHaveURL(/first-paper\/research$/);
    await page.locator(".lesson-topic.lesson-focus").click();
    await expect(page).toHaveURL(/research\/new\/\d+$/);
    await page.reload();
    let measured = false;
    let submitted = false;
    const finish = lesson.getByText("Öğreticiyi bitir");
    for (let i = 0; i < 40; i++) {
      await expect(next.or(finish)).toBeVisible();
      if (await finish.isVisible()) break;
      if ((await next.getAttribute("data-research-action")) === "shared")
        measured = true;
      if ((await next.getAttribute("data-journal")) === "0") submitted = true;
      await next.click();
    }
    await expect(finish).toBeVisible();
    expect(measured).toBeTruthy();
    expect(submitted).toBeTruthy();
    await finish.click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator(".lesson-focus")).toHaveCount(0);
  });

for (const field of ["Fizik", "Kimya", "Biyoloji", "Tıp", "Matematik"]) {
  test("tutorial and free play in " + field, async ({ page }) => {
    await startInText(page);
    for (const guided of [false, true]) {
      await page.goto("/#/new");
      const tutorial = page.getByRole("radio", { name: "Öğreticili oyun" });
      await expect(tutorial).toBeChecked();
      const mode = guided ? "Öğreticili oyun" : "Serbest oyun";
      await page.getByRole("radio", { name: mode }).check();
      await page.getByRole("radio", { name: field, exact: true }).check();
      for (let i = 0; i < 2; i++)
        await page.getByRole("button", { name: "İleri", exact: true }).click();
      await expect(page.getByText(mode, { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Kariyeri başlat" }).click();
      if (guided) {
        await expect(page.locator(".first-paper")).toBeVisible();
        await expect(page.locator(".lesson-focus")).toBeVisible();
        await page.getByText("Serbest oyuna geç").click();
      } else {
        await expect(page.locator(".coach-toggle")).toHaveAttribute(
          "aria-expanded",
          "false",
        );
        await page.reload();
        await expect(page.locator(".coach-toggle")).toHaveAttribute(
          "aria-expanded",
          "false",
        );
      }
      await expect(page).toHaveURL(/#\/$/);
      await expect(page.locator(".first-paper")).toHaveCount(0);
    }
  });
}

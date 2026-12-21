import { test, expect, type Page } from "@playwright/test";
test.use({ viewport: { width: 1200, height: 850 }, hasTouch: true });

async function graphicCareer(page: Page) {
  await page.goto("/#/new");
  await page.locator(".mode-prompt button").nth(1).click();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let n = 0; n < 2; n++)
    await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await page.locator(".observatory").waitFor();
  await page.goto("/#/staff");
}

test("paid work shows its duration and income through the weekly settlement", async ({ page }) => {
  await graphicCareer(page);
  const card = page.locator(".staff-tasks");
  const paid = card.locator('[data-task="paid-work"]');
  await expect(paid).toContainText("Fabrika cihazı kalibrasyonu");
  await expect(paid).toContainText("1 hafta · Hafta sonunda ödenir");
  await expect(paid).toContainText(/\+.*3,05/);
  await paid.getByRole("button", { name: "Kabul et" }).click();
  await expect(card.getByRole("status")).toContainText("Ücretli iş");
  await page.reload();
  await expect(card.getByRole("status")).toContainText("Ücretli iş");
  await page.getByRole("button", { name: "Haftayı bitir", exact: true }).first().click();
  await expect(card.getByRole("status")).toContainText("Boşta");
  await expect(page.locator("#g-week-summary")).toContainText("Ücretli iş geliri");
  await expect(card.locator('[data-task="paid-work"]')).toHaveCount(0);
});

test("task cards start research with the chosen hire, join, leave and train", async ({
  page,
}) => {
  await graphicCareer(page);
  await page.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  await page.getByRole("button", { name: "İşe al · Albert Einstein" }).click();
  await page.getByRole("tab", { name: /Kadro/ }).click();
  const people = page.locator(".g-staff-card"),
    card = page.locator(".staff-tasks");
  await people.nth(1).tap();
  await expect(card).toHaveAttribute("aria-label", "Albert Einstein");
  // The specialty's proposals lead the list and say so.
  const first = card.locator('[data-task^="open-"]').first();
  await expect(first).toHaveAttribute("data-fit", "high");
  const run = async (prefix: string) => {
    if (/^(write-|conference)/.test(prefix)) {
      const group = card.locator(".g-task-group");
      if (!(await group.evaluate((el: HTMLDetailsElement) => el.open)))
        await group.locator("summary").tap();
    }
    const task = card.locator('[data-task^="' + prefix + '"]').first();
    await expect(task).toBeVisible({ timeout: 5000 });
    await task.getByRole("button").tap();
  };
  await expect(first).toContainText("Kurulum bedeli");
  await run("open-");
  await expect(card.locator(".g-task-status a")).toBeVisible();
  await people.first().tap();
  await run("join-");
  await expect(card.locator(".g-task-status a")).toBeVisible();
  await run("leave");
  await expect(card.getByRole("status")).toContainText("Boşta");
  await run("train");
  await expect(card).toContainText("Sonraki eğitim");
  await page.reload();
  await expect(card).toContainText("Sonraki eğitim");
  await people.nth(1).tap();
  await expect(card.locator(".g-task-status a")).toBeVisible();
  // On a phone the dossier opens as a sheet over the roster.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".g-dossier[data-open]")).toBeVisible();
  await expect(card.locator('[data-task^="write-"]').first()).toContainText("Posta");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await run("write-");
  await expect(card.getByRole("status")).toContainText("Mektup");
  await run("conference");
  await expect(card.getByRole("status")).toContainText("Konferans");
  await page.getByRole("button", { name: "Kapat" }).tap();
  await expect(page.locator(".g-dossier[data-open]")).toHaveCount(0);
});

test("historical profiles filter as archive cards and applicants open every value", async ({
  page,
}) => {
  await graphicCareer(page);
  await page.getByRole("tab", { name: /Tarihsel profiller/ }).click();
  const archive = page.locator("#g-staff-panel-archive");
  const cards = archive.locator(".g-archive-card");
  const all = await cards.count();
  expect(all).toBeGreaterThan(6);
  await archive.getByRole("group", { name: "Dala göre süz" }).getByRole("button", { name: "Kimya" }).click();
  await expect.poll(() => cards.count()).toBeLessThan(all);
  for (const text of await cards.allTextContents()) expect(text).toContain("Kimya");
  await archive.getByLabel("Ad ara").fill("Curie");
  await expect(cards).toHaveCount(1);
  await cards.first().click();
  await expect(archive.locator(".g-archive-file h3")).toHaveText("Marie Curie");
  await expect(archive.getByRole("button", { name: "İşe al · Marie Curie" })).toBeVisible();

  await page.getByRole("tab", { name: /Başvurular/ }).click();
  const applicants = page.locator("#g-staff-panel-applicants");
  // The first application opens with its values; another card's "Ayrıntı" switches to it.
  const detail = applicants.locator("#g-applicant-detail");
  await expect(detail).toBeVisible();
  await applicants.getByRole("button", { name: "Ayrıntı", exact: true }).first().click();
  await expect(detail).toContainText("Alan deneyimi");
  await expect(detail.locator(".g-field-box[data-expert]")).toHaveCount(1);
  await expect(detail.locator("meter")).toHaveCount(8);
  await applicants.getByRole("button", { name: "Ayrıntı açık" }).click();
  await expect(detail).toHaveCount(0);
});

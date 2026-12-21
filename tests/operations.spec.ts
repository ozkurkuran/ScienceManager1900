import { test, expect, type Page } from "@playwright/test";
import { startInText } from "./interface-mode";

test.beforeEach(async ({ page }) => startInText(page));

async function fresh(p: Page) {
  await p.goto("/#/new");
  await p.getByRole("radio", { name: "Serbest oyun" }).check();
  await p.getByRole("radio", { name: "Fizik", exact: true }).check();
  await p.getByRole("button", { name: "İleri" }).click();
  await p.getByRole("button", { name: "İleri" }).click();
  await p.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(p.getByText("Kurum yönetimi · 1900–2026")).toBeVisible();
}

for (const width of [1360, 390])
  test("operations: postpone a proposal, pause and resume research, see device condition " + width, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await fresh(page);

    await page.goto("/#/research/proposals");
    const proposals = page.locator("article.proposal");
    const before = await proposals.count();
    expect(before).toBeGreaterThan(1);
    await proposals.first().getByRole("button", { name: "8 hafta ertele" }).click();
    await expect(proposals).toHaveCount(before - 1);

    // Start the first proposal that can start right away.
    await proposals
      .filter({ has: page.getByRole("button", { name: "Başlat" }) })
      .first()
      .getByRole("button", { name: "Başlat" })
      .click();
    await expect(page).toHaveURL(/#\/research\/\d+$/);
    await page.getByRole("button", { name: /Araştırmayı duraklat/ }).click();
    await expect(page.getByText("Duraklatıldı").first()).toBeVisible();
    await page.getByRole("button", { name: /Araştırmayı sürdür/ }).click();
    await expect(page.getByRole("button", { name: /Araştırmayı duraklat/ })).toBeVisible();

    await page.goto("/#/devices/workshop");
    await expect(page.getByText(/Durum: İyi/).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

test("system: pause groups, backup frequency, backup card and slot version", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await fresh(page);
  await page.goto("/#/system/settings");
  await expect(page.getByText("Zamanı durduran olaylar")).toBeVisible();
  const rival = page.getByRole("switch", { name: "Rakip yayını ve duyurusu" });
  await rival.click();
  await expect(rival).toHaveAttribute("aria-checked", "false");
  await page.getByLabel("Otomatik yedek sıklığı").selectOption("4");
  await page.goto("/#/system");
  await expect(page.getByRole("heading", { name: "Otomatik yedek" })).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: /Haftayı bitir/ }).first().click();
    await expect(page.getByText("Hafta hesaplanıyor…")).toHaveCount(0);
  }
  await page.goto("/#/system");
  await expect(page.getByRole("button", { name: "Yedeği yükle" })).toBeVisible();
  await page.getByRole("button", { name: "Kaydet" }).first().click();
  await expect(page.getByText(/^Sürüm v\d+\.\d+\.\d+$/).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("devices: sell an unused device second-hand", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1360, height: 900 });
  await fresh(page);
  await page.goto("/#/labs");
  const rows = page.getByRole("table").last().locator("tbody tr");
  const before = await rows.count();
  const sell = page.getByRole("button", { name: /İkinci el sat · \+/ });
  await expect(sell).toBeVisible();
  await expect(page.getByText(/dayanma .* → .* hafta/)).toBeVisible();
  await sell.click();
  await expect(rows).toHaveCount(before - 1);
  expect(errors).toEqual([]);
});

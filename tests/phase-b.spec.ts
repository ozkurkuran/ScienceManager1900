import { test, expect } from "@playwright/test";

test("Phase B: first-generation genealogy in Council and observable rival history in Rivals", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 860 });
  // A paper accepted during the delegated year opens a celebration over the page.
  await page.addLocatorHandler(page.locator("dialog.g-event[open]"), () => page.keyboard.press("Escape"));

  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();

  // Open Research Council -> Training and migration tab, enroll a graduate student.
  await page
    .getByRole("link", { name: "Araştırma kurulu", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Eğitim ve göç" }).click();
  await expect(
    page.getByText("Lisansüstü eğitim ve bilimsel soy ağacı"),
  ).toBeVisible();
  await page.getByRole("button", { name: /Danışman yap/ }).first().click();

  // Student #S1 appears with immutable tag and separate start & expected completion dates.
  await expect(page.getByText("#S1")).toBeVisible();
  await expect(page.getByText("Eğitimde")).toBeVisible();
  await expect(page.getByText(/Beklenen bitiş/)).toBeVisible();

  // Delegate 52 weeks so student reaches awaiting_decision and rivals publish papers.
  await page.goto("/#/career");
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  await page.getByLabel("Devir süresi").selectOption("52");
  const delegate = page.getByRole("button", { name: /Yönetimi devret · 52/ });
  await delegate.click();
  await expect(delegate).toBeEnabled();

  // Return to Council and retain #S1 -> actual placement date is shown.
  await page.goto("/#/council");
  await page.getByRole("button", { name: "Eğitim ve göç" }).click();
  await expect(page.getByText("Karar bekliyor", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Kurumda tut|Kurumda bırak|Tut/ }).first().click();
  await expect(page.getByText("Kurumda kaldı")).toBeVisible();
  await expect(page.getByText(/Fiilî yerleştirme/)).toBeVisible();

  // Open Rivals screen and verify observable history & direct vs uncited counts.
  await page.goto("/#/rivals");
  await expect(
    page.getByText("Makalenize doğrudan atıf").first(),
  ).toBeVisible();
  await expect(
    page.getByText("Yayınınızdan sonra aynı konuda (atıfsız)").first(),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

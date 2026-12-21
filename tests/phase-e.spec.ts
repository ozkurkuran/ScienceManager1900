import { test, expect } from "@playwright/test";

test("Phase E: all six advisory policies appear in Career and switch cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 860 });

  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByLabel("Dünya tohumu").fill("1900");
  await page.getByRole("button", { name: "İleri" }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();

  await page.goto("/#/career");
  await page.getByText("Kurum yönetimi · 1900–2026").click();
  const advisory = page.getByRole("region", {
    name: "Grup politikası · Yalnız öneri",
  });
  const policySelect = advisory.getByLabel("Politika");
  for (const val of [
    "pioneer",
    "theoretical",
    "applied",
    "austerity",
    "fast_publish",
    "verification",
  ]) {
    await policySelect.selectOption(val);
    await expect(policySelect).toHaveValue(val);
  }
  expect(errors).toEqual([]);
});

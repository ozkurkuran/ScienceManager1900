import { expect, test } from "@playwright/test";
import { chooseInterface, startInText } from "./interface-mode";
import { readFileSync } from "node:fs";
import type releasesData from "../apps/web/src/releases.json";

const releases: typeof releasesData = JSON.parse(
  readFileSync(
    new URL("../apps/web/src/releases.json", import.meta.url),
    "utf8",
  ),
);

for (const width of [375, 1360]) {
  test(`shows the running version in both views at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/#/research");

    const version = `v${releases[0].version}`;
    const graphicVersion = page.locator(".g-top").getByRole("link", {
      name: `Değişiklik günlüğü · ${version}`,
    });
    await expect(graphicVersion).toBeInViewport();
    await expect(graphicVersion).toHaveText(version);
    await graphicVersion.click();
    await expect(page).toHaveURL(/#\/changelog$/);

    await chooseInterface(page, "Metin");
    await page.goto("/#/changelog");
    const textHeader = page.locator(width < 600 ? ".m-header" : ".topbar");
    await expect(textHeader.getByText(version, { exact: false }).first()).toBeInViewport();
  });

  test(`localized release history at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await startInText(page);
    await page.goto("/#/start");
    await expect(page.locator(".start-panel .eyebrow")).toContainText(
      `v${releases[0].version} · ${releases[0].name[0]}`,
    );
    await page.goto(width === 375 ? "/#/more" : "/#/");
    await page
      .getByRole("link", {
        name: `Değişiklik günlüğü · v${releases[0].version}`,
      })
      .click();
    await expect(
      page.getByRole("heading", { name: "Değişiklik günlüğü", exact: true }),
    ).toBeVisible();
    await expect(page.locator("time")).toHaveCount(releases.length);
    await expect(
      page.getByText(`v${releases[0].version} · ${releases[0].name[0]}`, {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator("time").first()).toHaveAttribute(
      "datetime",
      releases[0].releasedAt,
    );
    await expect(page.locator("time").first()).toContainText(
      /\d{2}:\d{2}:\d{2} \(UTC\+03:00\)/,
    );
    await page.getByRole("combobox", { name: "Dil" }).first().selectOption("en");
    await expect(
      page.getByText(`v${releases[0].version} · ${releases[0].name[1]}`, {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Changelog", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(releases[0].changes[0][1], { exact: true }),
    ).toBeVisible();
  });
}

test("version stays visible during setup, play, scrolling and rotation", async ({
  page,
}) => {
  await startInText(page);
  const version = "v" + releases[0].version;
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#/new");
  await expect(page.locator(".setup-panel .eyebrow")).toContainText(version);
  await expect(page.getByText(/Tek dala odaklanırsan/)).toBeVisible();
  const next = page.getByRole("button", { name: "İleri" });
  await expect(next).toBeDisabled();
  const physics = page.getByRole("radio", { name: "Fizik", exact: true });
  await physics.check();
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Kimya", exact: true }).check();
  await expect(physics).not.toBeChecked();
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  for (const [width, height] of [
    [375, 812],
    [740, 360],
    [1360, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const label = page
      .locator("header")
      .getByText(version)
      .filter({ visible: true })
      .first();
    await expect(label).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    if (width === 375)
      await expect(page.locator(".header-strip")).toContainText(version);
    await expect(label).toBeInViewport();
  }
});

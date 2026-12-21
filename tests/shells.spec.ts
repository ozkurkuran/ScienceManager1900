import { test, expect } from "@playwright/test";
import { boards } from "../apps/web/src/ui/grafik/routes";
import records from "../packages/content/dossiers.json" with { type: "json" };
const physics = new Set(records.physics.map((x) => x.title.split("|")[0]));
const paths = [
  ...Object.values(boards).flat(),
  "/system/manual",
  "/changelog",
  "/system/help",
  "/more",
  "/research/new/0",
];
for (const width of [1440, 390])
  test(
    "same action controls survive mode changes " + width,
    async ({ page }, testInfo) => {
      test.setTimeout(150000);
      const failures: string[] = [];
      page.on("pageerror", (e) => failures.push(e.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/#/new");
      await page.locator(".mode-prompt button").first().click();
      await page.getByRole("radio", { name: "Serbest oyun" }).check();
      await page.getByRole("radio", { name: "Fizik", exact: true }).check();
      for (let n = 0; n < 2; n++)
        await page.getByRole("button", { name: "İleri" }).click();
      await page.getByRole("button", { name: "Kariyeri başlat" }).click();
      await page.locator(".app").waitFor();
      const inventory: Record<string, string[]> = {};
      for (const path of paths) {
        await page.goto("/#" + path);
        await page.locator('[data-screen="' + path + '"]').waitFor();

        const labels = async (selector: string) =>
          page
            .locator(selector)
            .locator("button,input,select,textarea,summary")
            .evaluateAll((nodes) =>
              nodes
                .filter((el) => !el.closest(".play-options,.density-choice,.coach,.m-weekbar"))
                .map((el) =>
                  [
                    el.tagName,
                    el.getAttribute("aria-label") ||
                      el.textContent
                        ?.trim()
                        .replace(/riski (%\d+|düşük|orta|yüksek)/, "riski ~")
                        .slice(0, 90) ||
                      el.getAttribute("type"),
                    el.hasAttribute("disabled"),
                  ].join(" "),
                )
                .sort(),
            );
        const before = await labels("main > .shared-outlet");
        inventory[path] = before;
        const url = page.url();
        await page.keyboard.press("Alt+g");
        const graphic = page.locator(".graphic");
        await expect(graphic).toBeVisible();
        await expect(
          graphic.locator(".sidenav,.coach,.m-header,.tabbar,.topbar"),
        ).toHaveCount(0);
        await expect(page).toHaveURL(url);
        const board =
          Object.entries(boards).find(([, list]) =>
            (list as readonly string[]).includes(path),
          )?.[0] ?? (path.startsWith("/research/new/") ? "Arastirma" : "Panel");
        await expect(graphic).toHaveAttribute("data-board", board);
        if (path === "/") {
          const box = await page.locator(".observatory canvas").boundingBox();
          expect(box!.y + box!.height).toBeLessThanOrEqual(
            (await page.locator(".g-desk").boundingBox())!.y,
          );
        } else {
          if (path === "/system/settings")
            await expect(graphic.locator(".play-options")).toBeVisible();
          else await expect(graphic.locator(".play-options")).toHaveCount(0);
        }
        {
          const after = await labels(
            path === "/" ? ".scene-desk" : path === "/new" ? ".g-career" : ".g-paper",
          );
          // The graphical career flow picks the career type from a compact select.
          if (path === "/new" && (await graphic.locator("#gc-career-type").count()))
            for (const label of before)
              if (/^SUMMARY Bilim kariyeri|^INPUT radio/.test(label)) after.push(label);
          // The graphical roster offers paid work as a task card.
          const paid = "BUTTON Ücretli işi kabul et false";
          if (before.includes(paid) && !after.includes(paid)) {
            const tasks = graphic.locator(".staff-tasks");
            await expect(tasks.locator('[data-task="paid-work"] button')).toBeEnabled();
            after.push(paid);
          }
          // The staff desk replaces the scientist list with archive cards and
          // each applicant's value summary with its "Details" panel.
          if (path.startsWith("/staff")) {
            const archive = await graphic.locator(".g-archive-card").count();
            const details = await graphic.locator(".g-applicant button[aria-expanded]").count();
            for (const label of before) {
              if (label.startsWith("SELECT ") && archive > 0) after.push(label);
              if (/^SUMMARY Oyun değerleri/.test(label) && details > 0) after.push(label);
            }
          }
          // The graphical market shows names without circumflex letters and
          // renames a few controls (tabs carry counts, buy boxes their price).
          if (path === "/devices/market") {
            const plain = (s: string) =>
              s.normalize("NFD").replace(/\u0302/g, "").normalize("NFC");
            const twins: [RegExp, RegExp][] = [
              [/^BUTTON Cihaz pazarı /, /^BUTTON Katalog /],
              [/^BUTTON Cihazlarım /, /^BUTTON Cihazlarım · \d+ /],
              [/^BUTTON Tedarikçiler /, /^BUTTON Tedarikçiler · \d+ /],
              [/^BUTTON Teknik /, /^BUTTON Teknik · \d+\/100 /],
              [/^BUTTON Satın al/, /^BUTTON Satın al · /],
              [/^BUTTON Atölyede prototip/, /^BUTTON Atölyede prototip · /],
              [/^BUTTON Alım seçenekleri/, /^BUTTON Alım seçenekleri /],
            ];
            for (const label of before) {
              const twin = twins.find(([text]) => text.test(label))?.[1];
              if (
                after.some((a) => a === plain(label)) ||
                (twin && after.some((a) => twin.test(a)))
              )
                after.push(label);
            }
          }
          // Grafik shows every step of the mobile new-research wizard at once,
          // so the wizard's Back/Next buttons have no counterpart there.
          if (path.startsWith("/research/new") && (await graphic.locator(".g-newres").count()))
            for (const label of before)
              if (/^BUTTON (Geri|İleri) /.test(label)) after.push(label);
          // The literature desk turns the Metin expanders into views: history and
          // period news become timeline tags (future news hidden by design), the
          // journal expanders become covers, and the source list opens in a drawer.
          if (path === "/literature") {
            const view = (name: RegExp) => graphic.getByRole("tab", { name }).click();
            await view(/Dergi/);
            const journals = await graphic.locator(".g-lit-journal").count();
            await view(/Dönem/);
            const tags = await graphic.locator("[data-entry]").evaluateAll((n) => n.map((e) => e.getAttribute("data-entry")));
            const news = await graphic
              .locator("[data-news]")
              .evaluateAll((n) => n.reduce((s, e) => s + Number(e.getAttribute("data-news")), 0));
            const drawer = await graphic.getByRole("button", { name: /Kaynak bağlantılarını aç · 61/ }).count();
            await view(/Konu/);
            for (const label of before) {
              const text = label.replace(/^SUMMARY /, "").replace(/ false$/, "");
              if (!label.startsWith("SUMMARY ") && label !== "INPUT search false") continue;
              if (/^\d{4} · /.test(text) && tags.includes(text)) after.push(label);
              else if (/ · \d+ hafta · \d+ yayın$/.test(text) && journals === 3) after.push(label);
              else if ((label === "INPUT search false" || /^Ek kaynak bağlantıları · 61$/.test(text)) && drawer) after.push(label);
              else if ((physics.has(text) || text.startsWith("Fizik haber arşivi")) && news === 24) after.push(label);
            }
          }
          const missing = before.filter((a) => !after.includes(a));
          if (missing.length) failures.push(path + " " + missing.join(", "));
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (overflow > 0) failures.push(path + " overflow " + overflow);
        await page.keyboard.press("Alt+g");
        await expect(graphic).toHaveCount(0);
        await expect(page).toHaveURL(url);
      }
      await import("node:fs").then((fs) =>
        fs.writeFileSync(
          testInfo.outputPath("actions.json"),
          JSON.stringify(inventory, null, 2),
        ),
      );
      await testInfo.attach("actions", {
        body: JSON.stringify(inventory, null, 2),
        contentType: "application/json",
      });
      expect(failures).toEqual([]);
    },
  );
for (const mode of ["text", "graphic"])
  test("publish and reopen the same career in " + mode, async ({ page }) => {
    await page.goto("/#/research/proposals");
    await page
      .locator(".mode-prompt button")
      .nth(mode === "graphic" ? 1 : 0)
      .click();
    await page.getByRole("button", { name: "Projeyi başlat" }).first().click();
    await expect(page).toHaveURL(/#\/research\/\d+/);
    const detail = page.url();
    await page.keyboard.press("Alt+g");
    await expect(page).toHaveURL(detail);
    if (mode === "text")
      await expect(page.locator('[data-board="Proje"]')).toBeVisible();
    await page.keyboard.press("Alt+g");
    const week = async () => {
      await page.goto("/#/");
      const date = page.locator(".clock-date,.g-date").first();
      const before = await date.textContent();
      await page
        .getByRole("button", { name: "Haftayı bitir", exact: true })
        .first()
        .click();
      await expect(date).not.toHaveText(before!);
    };
    await week();
    await page.goto(detail);
    if (mode === "graphic") await page.getByRole("tab", { name: "Yayımla" }).click();
    await page.getByRole("button", { name: /Nova Acta/ }).click();
    await week();
    await week();
    if (mode === "graphic") {
      const published = page.locator('[data-event="OlayKabul"]');
      await expect(published).toBeVisible();
      await expect(published.getByRole("link", { name: /^Sıradaki konu/ })).toHaveAttribute("href", /^#\/research\/new\/\d+$/);
      await page.keyboard.press("Escape");
    }
    const guide = page.locator(mode === "graphic" ? ".g-advisor" : ".coach");
    const nextAction = guide.locator(".btn-primary");
    await expect(nextAction).toBeVisible();
    const instituteAction = await nextAction.innerText();
    await page.goto(detail);
    await expect(guide).toContainText("Bu araştırma yayımlandı.");
    await expect(nextAction).toHaveText(instituteAction);
    await expect(nextAction).toBeEnabled();
    await guide.getByRole("link", { name: /Yayınları incele|Yayınlarım/ }).click();
    await expect(page).toHaveURL(/#\/publications$/);
    await expect(page.getByRole("link", { name: /^Sıradaki konu/ })).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Nova Acta/).first()).toBeVisible();
    await page.keyboard.press("Alt+g");
    await expect(page.getByText(/Nova Acta/).first()).toBeVisible();
  });

test("keyboard switch preserves form and focused instrument", async ({
  page,
}) => {
  await page.goto("/#/new");
  await page.locator(".mode-prompt button").last().click();
  const field = page.getByRole("radio", { name: "Fizik", exact: true });
  await field.check();
  await page.keyboard.press("Alt+g");
  await expect(field).toBeChecked();
  await page.keyboard.press("Alt+g");
  await expect(field).toBeChecked();
  await page.goto("/#/labs");
  const pin = page.locator(".cell[aria-pressed]").last();
  await pin.press("Enter");
  const name = await pin.getAttribute("aria-label");
  await page.keyboard.press("Alt+g");
  await expect(page.locator('.cell[aria-pressed="true"]')).toHaveAttribute(
    "aria-label",
    name!,
  );
  await page.goto("/#/system/settings");
  await page.locator(".mode-prompt button").last().click();
  await page.reload();
  await expect(page.locator(".graphic")).toBeVisible();
});

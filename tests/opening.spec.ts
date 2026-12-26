import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

const start = async (page: Page) => {
  await page.goto("/#/new");
  await page.getByRole("radio", { name: "Serbest oyun" }).check();
  await page.getByRole("radio", { name: "Fizik", exact: true }).check();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "İleri", exact: true }).click();
  await page.getByRole("button", { name: "Kariyeri başlat" }).click();
  await expect(page.locator(".g-date").first()).toBeVisible();
};
const heading = "Kariyerin başka bir sekmede açık";

test("one tab plays at a time, and the career can be taken over without losing a week", async ({ context, page }) => {
  await start(page);
  await page.goto("/#/");
  const date = page.locator(".g-date").first();
  const first = await date.textContent();
  await page.keyboard.press("Enter");
  await expect(date).not.toHaveText(first!);
  const played = await date.textContent();

  const other = await context.newPage();
  await other.goto("/#/");
  await expect(other.getByRole("heading", { name: heading })).toBeVisible();
  await other.getByRole("button", { name: "Burada devam et" }).click();
  await expect(other.locator(".g-date").first()).toHaveText(played!);
  await expect(page.getByRole("heading", { name: heading })).toBeVisible();

  // A new release reloads both tabs at once: the playing tab keeps the career.
  await Promise.all([other.reload(), page.reload()]);
  await expect(other.locator(".g-date").first()).toHaveText(played!);
  await expect(page.getByRole("heading", { name: heading })).toBeVisible();
});

test("a long career opens from its stored world after a reload", async ({ page }) => {
  const save = execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { createWorld, serialize, step } from './packages/engine/index.ts';
      const w = createWorld("long", 1, true, true, [0]);
      for (let i = 0; i < 5; i++) step(w);
      // Free commands make the history long without a bankruptcy.
      for (let i = 0; i < 315; i++) step(w, { type: i % 2 ? "unfollow" : "follow", q: 0 });
      console.log(serialize(w));
    `,
  ]);
  await start(page);
  await page.goto("/#/system");
  await page.locator("input[type=file]").setInputFiles({ name: "long.json", mimeType: "application/json", buffer: save });
  const stored = () =>
    page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const open = indexedDB.open("ScienceManager1900");
          open.onsuccess = () => {
            const get = open.result.transaction("game").objectStore("game").get("checkpoint:0");
            get.onsuccess = () => {
              open.result.close();
              resolve(get.result?.world.log.length ?? 0);
            };
          };
        }),
    );
  await expect.poll(stored).toBe(320);
  await page.goto("/#/");
  const date = page.locator(".g-date").first();
  await expect(date).toContainText("1900");
  const before = await date.textContent();
  await page.reload();
  await expect(date).toHaveText(before!);
});

test("a full storage drops the stored worlds and still saves the career", async ({ page }) => {
  // The first save after the start fails as it does when the browser is out of room.
  await page.route("**/worker.ts*", async (route) => {
    const response = await route.fetch();
    const code = `
      const put = IDBObjectStore.prototype.put; let fails = 0;
      IDBObjectStore.prototype.put = function (value, key) {
        if (key === "current" && this.transaction && ++fails === 2) { this.transaction.abort(); return {}; }
        return put.call(this, value, key);
      };\n`;
    await route.fulfill({ response, body: code + (await response.text()) });
  });
  await start(page);
  await page.goto("/#/");
  const date = page.locator(".g-date").first();
  const first = await date.textContent();
  await page.keyboard.press("Enter");
  await expect(date).not.toHaveText(first!);
  const played = await date.textContent();
  await page.unrouteAll();
  await page.reload();
  await expect(date).toHaveText(played!);
});

test("damaged slot descriptions do not block the career or hide intact saves", async ({ page }) => {
  await start(page);
  await page.goto("/#/");
  const date = page.locator(".g-date").first();
  const first = await date.textContent();
  await page.keyboard.press("Enter");
  await expect(date).not.toHaveText(first!);
  const played = await date.textContent();
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("ScienceManager1900");
    open.onsuccess = () => {
      const tx = open.result.transaction("game", "readwrite");
      const store = tx.objectStore("game");
      const current = store.get("current");
      current.onsuccess = () => {
        store.put(current.result, "save:0");
        store.put("{", "slot:0");
        store.put(current.result, "auto");
        store.put('{"departments":"invalid"}', "slot:auto");
        store.put("{", "slot:1");
        store.put("{", "save:1");
      };
      tx.oncomplete = () => { open.result.close(); resolve(); };
      tx.onabort = reject;
    };
    open.onerror = reject;
  }));
  await page.reload();
  await expect(date).toHaveText(played!);
  await page.goto("/#/system");
  await expect(page.locator(".slot-backup button")).toBeEnabled();
  const load = page.locator("article.candidate").getByRole("button", { name: "Yükle", exact: true });
  await expect(load.nth(0)).toBeEnabled();
  await expect(load.nth(1)).toBeDisabled();
  await expect(page.getByText(/Bozuk kayıt/)).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Üzerine yaz" })).toHaveCount(2);
});

test("a failed save leaves the last successful automatic backup intact", async ({ page }) => {
  await page.route("**/worker.ts*", async (route) => {
    const response = await route.fetch();
    const code = `
      const put = IDBObjectStore.prototype.put;
      let writes = 0;
      IDBObjectStore.prototype.put = function (value, key) {
        if (key === "current" && ++writes > 8) { this.transaction.abort(); return {}; }
        return put.call(this, value, key);
      };\n`;
    await route.fulfill({ response, body: code + (await response.text()) });
  });
  await page.route("**/probe.html", route => route.fulfill({ contentType: "text/html", body: "<html></html>" }));
  await page.goto("/probe.html");
  const result = await page.evaluate(async () => {
    let worker = new Worker("/worker.ts", { type: "module" });
    type Reply = { error: boolean; view: { t: number }; backup: { t: number } };
    const send = (command: object) => new Promise<Reply>((resolve, reject) => {
      worker.onmessage = ({ data }) => { if (data.view) resolve(data); };
      worker.onerror = reject;
      worker.postMessage(command);
    });
    await send({ type: "init" });
    await send({ type: "new", seed: "backup", science: true, departments: [0], scenario: "standard" });
    await send({ type: "config", backup: 4 });
    for (let i = 0; i < 7; i++) await send({ type: "week" });
    const failed = await send({ type: "week" });
    worker.terminate();
    worker = new Worker("/worker.ts", { type: "module" });
    const reopened = await send({ type: "init" });
    const loaded = await send({ type: "loadAuto" });
    worker.terminate();
    return [failed.error, failed.view.t, failed.backup.t, reopened.view.t, reopened.backup.t, loaded.view.t];
  });
  expect(result).toEqual([true, 7, 4, 7, 4, 4]);
});

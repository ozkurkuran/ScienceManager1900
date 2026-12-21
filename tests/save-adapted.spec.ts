import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

test("loading a save that needed adapting tells the player", async ({ page }) => {
  const save = execFileSync(process.execPath, [
    "--import", "tsx", "--input-type=module", "-e", `
      import { createWorld, serialize, step } from './packages/engine/index.ts';
      const w = createWorld("adapted", 1, true, true, [0]);
      for (let i = 0; i < 6; i++) step(w);
      const saved = JSON.parse(serialize(w));
      // A project on a topic the career cannot open, as after a rule change.
      saved.commands.splice(3, 0, [0, { type: "open", q: 99999, d: -1, m: 0 }]);
      console.log(JSON.stringify(saved));
    `,
  ]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#/system");
  await page.locator("input[type=file]").setInputFiles({
    name: "adapted.json",
    mimeType: "application/json",
    buffer: save,
  });
  const notice = page.getByTestId("save-adapted");
  await expect(notice).toContainText("1 eski komut atlandı");
  await notice.getByRole("button", { name: "Kapat" }).click();
  await expect(notice).toBeHidden();
  expect(errors).toEqual([]);
});

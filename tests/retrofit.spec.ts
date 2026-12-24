import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { startInText } from "./interface-mode";

test("the lab upgrades an idle instrument and persists its generation", async ({
  page,
}) => {
  await startInText(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const save = execFileSync(process.execPath, [
    "--import",
    "tsx",
    "--input-type=module",
    "-e",
    `
      import {createWorld,legalActions,projectView,serialize,step} from './packages/engine/index.ts';
      const w=createWorld('hardware',1,true,true,[0]);
      step(w,{type:'delegate',i:1911,x:1,m:0});
      // An instrument in use cannot be upgraded: wait until the first, which the page shows, is free.
      while(!legalActions(projectView(w,0)).some(c=>c.type==='retrofit'&&c.d===0))step(w);
      console.log(serialize(w));
    `,
  ]);
  await page.goto("/#/system");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "upgrade.json",
      mimeType: "application/json",
      buffer: save,
    });
  await expect(page.locator(".clock-date").first()).toHaveText(/ 191\d/);
  await page.goto("/#/labs");
  const button = page.getByRole("button", { name: /Modernize et/ });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.locator('[data-generation^="191"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-generation^="191"]')).toBeVisible();
});

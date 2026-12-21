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
      import {createWorld,serialize,step} from './packages/engine/index.ts';
      const w=createWorld('hardware',1,true,true,[0]);
      step(w,{type:'delegate',i:1912,x:1,m:0});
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
  await expect(page.getByText("30 Aralık 1912").first()).toBeVisible();
  await page.goto("/#/labs");
  const button = page.getByRole("button", { name: /Modernize et/ });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.locator('[data-generation="1912"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-generation="1912"]')).toBeVisible();
});

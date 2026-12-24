import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { b } from "../packages/content";
import { createWorld, legalActions, outlook, projectView, step } from "../packages/engine";
import { SAFE_RUNWAY, hireAdvice, planFor, trimAdvice, trimOptions } from "../apps/web/src/game/advice";
import { nextStep } from "../apps/web/src/game/nextStep";
import { rescueLabels, rescuePhrases } from "../apps/web/src/features/rescue/text";
import type { World } from "../packages/contracts";

const career = () => createWorld("rescue-advice", 1, true, true, [0]);
const look = (w: World) => {
  const v = projectView(w, 0);
  return { v, acts: legalActions(v) };
};
/** Two years of a chosen yearly grant income, with `staff` specialists on the payroll. */
function settled(staff: number[], yearlyGrant: number, cash: number) {
  const w = career();
  const l = w.labs[0];
  w.t = 208;
  l.staff = [0, ...staff];
  l.cash = cash;
  l.ledger = [[0, "opening", b.cash], [130, "grant", yearlyGrant], [180, "grant", yearlyGrant]];
  return w;
}

test("the outlook counts recurring income, not prizes or creditors' money", () => {
  const w = settled([1], 200_000, 300_000);
  const before = outlook(w.labs[0], w.t);
  w.labs[0].ledger.push([190, "prize", 90_000], [191, "rescueLoan", 90_000], [192, "opening", 90_000]);
  expect(outlook(w.labs[0], w.t)).toEqual(before);
  w.labs[0].ledger.push([193, "royalty", 40_000]);
  expect(outlook(w.labs[0], w.t).income - before.income).toBe(10_000);
  expect(outlook(w.labs[0], w.t, { hire: [2] }).cost).toBeGreaterThan(before.cost + 52 * b.salary[1]);
  expect(outlook(w.labs[0], w.t, { drop: [1] }).cost).toBeLessThan(before.cost - 52 * b.salary[0]);
});

test("plenty of cash does not make an unaffordable salary sustainable", () => {
  const poor = look(settled([1, 2, 3], 120_000, 260_000)).v;
  expect(planFor(poor, 0, { hire: [4] })).toMatchObject({ sustainable: false });
  // The old rule alone would have approved it.
  expect(poor.lab.cash).toBeGreaterThan(SAFE_RUNWAY * 6000);
  const rich = look(settled([1], 320_000, 260_000)).v;
  expect(planFor(rich, 0, { hire: [4] }).sustainable).toBe(true);
});

test("the first specialist is still suggested early", () => {
  const { v, acts } = look(career());
  v.papers.push({ a: 0, q: 0, p: 0.9, t: 10, j: 0, groups: 1 } as never);
  expect(hireAdvice(v, acts)?.type).toBe("hire");
});

test("a team the income cannot carry leads to the smaller-team advice", () => {
  const w = settled([1, 2, 3], 100_000, 180_000);
  const { v, acts } = look(w);
  const i = trimAdvice(v, acts);
  expect(i).not.toBeNull();
  expect(nextStep(v, acts)).toEqual({ kind: "trim", i });
  expect(trimOptions(v)[0].plan.balance).toBeGreaterThan(planFor(v, 0).balance);
  // Someone on a project cannot leave now, so there is nothing to advise.
  expect(trimAdvice(v, acts.filter((c) => c.type !== "dismiss"))).toBeNull();
  const healthy = look(settled([1], 320_000, 260_000));
  expect(trimAdvice(healthy.v, healthy.acts)).toBeNull();
});

test("an open creditor meeting comes before everything else", () => {
  const w = career();
  w.labs[0].cash = 0;
  step(w);
  const { v, acts } = look(w);
  expect(nextStep(v, acts)).toEqual({ kind: "rescue" });
});

test("every text of the feature exists in all seven languages", () => {
  const dir = "apps/web/src/features/rescue/";
  const files = [
    ...readdirSync(dir).filter((f) => f.endsWith(".tsx")).map((f) => dir + f),
    "apps/web/src/components/UnlockTopics.tsx",
    "apps/web/src/components/NextStep.tsx",
  ];
  const old = readFileSync("apps/web/src/i18n.tsx", "utf8"); // Older phrases live in the locale tables.
  expect(old).toContain("featurePhrases");
  const keys = files.slice(0, -2).flatMap((f) =>
    [...readFileSync(f, "utf8").matchAll(/"([^"\n]+)\|([^"\n|]+)"/g)].map((m) => m[2]).filter((s) => s.trim()),
  );
  keys.push(...Object.values(rescueLabels).map((s) => s.split("|")[1]));
  expect(keys.length).toBeGreaterThan(60);
  for (const [lang, table] of Object.entries(rescuePhrases))
    for (const key of keys) expect(table[key], lang + ": " + key).toBeTruthy();
});

import { expect, test } from "vitest";
import {
  createWorld,
  growthHire,
  growthPurchase,
  deviceCost,
  legalActions,
  projectView,
  restore,
  serialize,
  step,
  yearEnd,
  profileFor,
} from "../packages/engine";

test("an idle institute expands by hiring and replays its decisions", () => {
  const w = createWorld("study-0", 1, true, true, [0]);
  step(w, {type:"delegate",i:1930,m:0,x:1});
  expect(w.labs[0].openFields!.length).toBeGreaterThan(1);
  expect(w.labs[0].ledger.some(([, k]) => k === "buy")).toBe(false);
  expect(restore(serialize(w))).toEqual(w);
}, 60000);

test("growth hires only when idle, solvent and into a field with fresh topics", () => {
  const w = createWorld("study-0", 1, true, true, [0]);
  const l = w.labs[0];
  const actions = legalActions(projectView(w, 0, true), false);
  // A fresh lab still has topics to open, so it does not hire.
  expect(actions.some((c) => c.type === "open")).toBe(true);
  expect(growthHire(l, w.t, actions, w.papers, 2000)).toBeUndefined();
  // With every topic started and plenty of cash, it hires outside physics.
  const idle = actions.filter((c) => c.type !== "open");
  const rich = { ...l, cash: 10_000_000, ledger: [] };
  const hire = growthHire(rich, yearEnd(1904), idle, w.papers, 2000);
  expect(hire?.type).toBe("recruit");
  expect(profileFor(hire!.d!)!.fields.some((f) => f !== "PHY")).toBe(true);
  // Without the cash for three more years of spending it waits.
  expect(growthHire({ ...rich, cash: 1000 }, yearEnd(1904), idle, w.papers, 2000)).toBeUndefined();
});

test("an idle lab buys the market device its open fields' topics need", () => {
  const w = createWorld("study-0", 1, true, true, [0]);
  const v = projectView(w, 0, true);
  const market = legalActions(v, true).filter((c) => c.type === "buy");
  const idle = legalActions(v, false).filter((c) => c.type !== "open");
  // Without any device, every measured physics topic is blocked.
  const bare = { ...w.labs[0], devices: [], cash: 10_000_000, ledger: [] };
  const buy = growthPurchase(bare, w.t, idle, market, w.papers, 2000);
  expect(buy?.type).toBe("buy");
  expect(market).toContain(buy);
  // It keeps the price plus three years of spending, and waits while busy or short.
  const price = deviceCost(buy!.i!, bare, 1900);
  expect(growthPurchase({ ...bare, cash: price }, w.t, idle, market, w.papers, 2000)).toBeUndefined();
  expect(growthPurchase(bare, w.t, legalActions(v, false), market, w.papers, 2000)).toBeUndefined();
});

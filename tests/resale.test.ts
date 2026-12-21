import { expect, test } from "vitest";
import {
  canSell,
  conditionFactor,
  createWorld,
  demandFactor,
  fits,
  growthSale,
  legalActions,
  projectView,
  removeDevice,
  resaleValue,
  restore,
  serialize,
  step,
} from "../packages/engine";
import type { Lab, Project } from "../packages/contracts";
import { catalog, pilot } from "../packages/content";

function edition() {
  const w = createWorld("resale-0", 1, true, true, [0]);
  return w;
}
const project = (q: number, d: number, status: Project["status"]) =>
  ({ q, d, status, data: [], team: [] }) as unknown as Project;

test("worse condition and broken devices fetch less", () => {
  const z = { model: 0, x: 0, y: 0, epoch: 0, broken: false } as Lab["devices"][number];
  expect(conditionFactor({ ...z, condition: 100 })).toBeCloseTo(0.8);
  expect(conditionFactor({ ...z, condition: 50 })).toBeCloseTo(0.5);
  expect(conditionFactor({ ...z, condition: 0 })).toBeCloseTo(0.2);
  expect(conditionFactor({ ...z, broken: true })).toBeCloseTo(0.15);
  const w = edition();
  const l = w.labs[0];
  const fresh = resaleValue(l, 0, w.t, w.papers);
  l.devices[0] = { ...l.devices[0], condition: 30 };
  expect(resaleValue(l, 0, w.t, w.papers)).toBeLessThan(fresh);
  l.devices[0] = { ...l.devices[0], broken: true };
  expect(resaleValue(l, 0, w.t, w.papers)).toBeLessThan(fresh / 3);
});

test("market demand raises the price, but never above the new price", () => {
  expect(demandFactor(0)).toBeCloseTo(0.6);
  expect(demandFactor(4)).toBeCloseTo(0.9);
  expect(demandFactor(100)).toBeCloseTo(1.2);
  expect(0.8 * demandFactor(100)).toBeLessThan(1);
});

test("only the device used by an unfinished project or draft is locked", () => {
  const w = edition();
  const l = w.labs[0];
  const base = l.devices[0];
  const lab = {
    ...l,
    devices: [base, { ...base, x: 1 }, { ...base, x: 2 }],
    projects: [project(1, 1, "active"), project(2, 2, "published")],
    drafts: {},
  } as Lab;
  expect(canSell(lab, 0)).toBe(true);
  expect(canSell(lab, 1)).toBe(false);
  expect(canSell(lab, 2)).toBe(true);
  expect(canSell(lab, 3)).toBe(false);
  expect(canSell({ ...lab, drafts: { 5: { m: 0, d: 2, t: 0 } } } as Lab, 2)).toBe(false);
});

test("removing a device renumbers published projects and breakdowns", () => {
  const w = edition();
  const base = w.labs[0].devices[0];
  const lab = {
    ...w.labs[0],
    devices: [{ ...base, x: 0 }, { ...base, x: 1 }, { ...base, x: 2 }],
    projects: [project(1, 0, "published"), project(2, 1, "published"), project(3, 2, "published")],
  } as Lab;
  const breakdowns: Record<number, number> = { 1: 10, 2: 20 };
  removeDevice(lab, 1, breakdowns);
  expect(lab.devices.map((z) => z.x)).toEqual([0, 2]);
  expect(lab.projects.map((p) => p.d)).toEqual([0, -1, 1]);
  expect(breakdowns).toEqual({ 1: 20 });
});

test("selling books the second-hand price and survives replay", () => {
  const w = edition();
  const v = projectView(w, 0, true);
  const sell = legalActions(v).find((c) => c.type === "sell");
  expect(sell).toBeDefined();
  const price = resaleValue(w.labs[0], sell!.d!, w.t, v.papers);
  const cash = w.labs[0].cash;
  const count = w.labs[0].devices.length;
  step(w, sell!);
  expect(w.labs[0].devices.length).toBe(count - 1);
  expect(w.labs[0].cash).toBe(cash + price);
  expect(w.labs[0].ledger.at(-1)).toEqual([w.t, "sell", price]);
  expect(serialize(restore(serialize(w)))).toEqual(serialize(w));
});

test("classic games and delegated plans never sell", () => {
  const old = createWorld("resale-0");
  expect(legalActions(projectView(old, 0, true)).some((c) => c.type === "sell")).toBe(false);
  const w = edition();
  expect(legalActions(projectView(w, 0, true), false).some((c) => c.type === "sell")).toBe(false);
});

test("a delegated lab short of cash sells an unneeded device, never its last one", () => {
  const w = edition();
  const l = w.labs[0];
  const sells = l.devices.map((_, d) => ({ type: "sell", d }));
  // Comfortable cash: keep everything.
  expect(growthSale(l, w.t, sells, w.papers, 100)).toBeUndefined();
  const poor = { ...l, cash: 10 };
  // The only working device is never sold.
  expect(growthSale({ ...poor, devices: [l.devices[0]] }, w.t, sells.slice(0, 1), w.papers, 100)).toBeUndefined();
  // A spare device no fresh topic needs goes, with a second working one left.
  const open = projectView(w, 0).available;
  const useless = catalog.names.findIndex((_, model) =>
    open.every((q) =>
      [0, 1].every((m) => !fits(model, pilot[q].mode, pilot[q].key.slice(0, 3), m, q)),
    ),
  );
  expect(useless).toBeGreaterThanOrEqual(0);
  const spare = { ...l.devices[0], model: useless, x: 5 } as Lab["devices"][number];
  const lab = { ...poor, devices: [l.devices[0], spare] } as Lab;
  const pick = growthSale(lab, w.t, [{ type: "sell", d: 0 }, { type: "sell", d: 1 }], w.papers, 100);
  expect(pick).toEqual({ type: "sell", d: 1 });
});

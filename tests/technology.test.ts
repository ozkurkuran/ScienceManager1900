import { equipmentReserve } from "../packages/engine/growth";
import { expect, test } from "vitest";
import { disciplines, futureStart, pilot } from "../packages/content";
import { generations, modelsByBase } from "../packages/content/technology";
import { routeStart } from "../packages/content/routes";
import {
  createWorld,
  projectView,
  marketInventory,
  yearEnd,
  deviceYear,
  requirement,
  readyFor,
  canShare,
  legalActions,
  step,
  validateCommand,
  serialize,
  restore,
  currentFor,
  retrofitPrice,
  effectiveYear,
  ageFactor,
  precisionFactor,
  throughput,
  bestSetups,
  serviceFee,
  wingOnline,
  wingRate,
  investment,
  deviceCost,
  yearAt,
} from "../packages/engine";
import { suitableDevices } from "../apps/web/src/game/selectors";
test("a fourth purchased device requires long-term carrying costs only for remaining years", () => {
  const l = createWorld("reserve", 1, true, true, [0]).labs[0];
  l.devices.push(unit(851), unit(852));
  expect(equipmentReserve(l, 1950)).toBe(0);
  l.devices.push(unit(854));
  expect(equipmentReserve(l, 1950)).toBeGreaterThan(0);
  expect(equipmentReserve(l, 2026) * 10).toBe(equipmentReserve(l, 1950));
  delete l.technology;
  expect(equipmentReserve(l, 1950)).toBe(0);
});
const start = () => createWorld("hardware", 1, true, true, [0]);
const unit = (model: number) => ({
  model,
  x: 0,
  y: 0,
  epoch: 0,
  broken: false,
});
test("all four access classes have a feasible setup at release, including a second unit where required", () => {
  const w = start(),
    l = w.labs[0];
  l.cash = 1e7;
  const counts = { theory: 0, shared: 0, single: 0, multi: 0 };
  for (let q = routeStart; q < futureStart; q++) {
    const r = requirement(l, q)!;
    counts[r.access]++;
    const year = pilot[q].year;
    w.t = yearEnd(year);
    l.openFields = [disciplines.indexOf(pilot[q].key.slice(0, 3))];
    const v = projectView(w, 0);
    v.available = [q]; // isolate hardware from publication prerequisites
    const market = legalActions(v)
      .filter((c) => c.type === "buy")
      .map((c) => c.i!);
    const candidates = modelsByBase
      .get(r.base)!
      .filter((i) => market.includes(i) && currentFor(l, q, unit(i)));
    expect(candidates.length, pilot[q].key).toBeGreaterThan(0);
    v.lab.devices = [unit(candidates.at(-1)!)];
    if (r.access === "multi") {
      expect(market).toContain(850);
      expect(suitableDevices(v, q, 0)).toEqual([]);
      v.lab.devices.push(unit(850));
    }
    const open = legalActions(v)
      .filter((c) => c.type === "open" && c.q === q && c.m === 0)
      .map((c) => c.d);
    expect(open, pilot[q].key).toContain(0);
    expect(open.includes(-1)).toBe(["shared", "theory"].includes(r.access));
    expect(open).toEqual(suitableDevices(v, q, 0));
  }
  expect(counts).toEqual({ theory: 106, shared: 213, single: 284, multi: 107 });
}, 30_000);
test("a retrofit is paid for once, improves performance and replays", () => {
  const w = start(),
    l = w.labs[0];
  const c = { type: "retrofit", d: 0 };
  expect(validateCommand(projectView(w, 0), c)).toBe(false);
  step(w, { type: "delegate", i: 1911, x: 1, m: 0 });
  const offered = () => legalActions(projectView(w, 0)).find((a) => a.type === "retrofit");
  // An instrument in use cannot be retrofitted: wait until one is free.
  for (let i = 0; i < 40 && !offered(); i++) step(w);
  const action = offered()!;
  expect(action).toBeDefined();
  const z = l.devices[action.d!],
    cash = l.cash,
    year = yearAt(w.t),
    fee = retrofitPrice(l, z, year);
  step(w, action);
  expect(l.cash).toBe(cash - fee);
  expect(effectiveYear(z)).toBe(year);
  expect(precisionFactor(z)).toBeLessThan(1);
  expect(throughput(z)).toBeGreaterThan(1);
  expect(validateCommand(projectView(w, 0), action)).toBe(false);
  expect(restore(serialize(w))).toEqual(w);
});
test("the new market is dated, all models can be used and older saves keep their rules", () => {
  const w = start(),
    l = w.labs[0],
    old = JSON.parse(serialize(w));
  delete old.technology;
  const previous = restore(JSON.stringify(old));
  expect(serialize(previous)).toEqual(JSON.stringify(old));
  expect(marketInventory(previous.labs[0], 2026, true)).toHaveLength(230);
  expect(marketInventory(l, 2026, true)).toHaveLength(330);
  const historic = [...generations].filter(([, g]) => g.since <= 2026);
  expect(historic).toHaveLength(100);
  for (const [model, g] of generations) {
    expect(deviceYear(model)).toBe(g.since);
    expect(marketInventory(l, g.since, true)).toContain(model);
    if (g.since > 1900)
      expect(marketInventory(l, g.since - 1, true)).not.toContain(model);
    expect(
      pilot.some(
        (t, q) =>
          t.year >= g.since &&
          requirement(l, q)?.base === g.base &&
          currentFor(l, q, unit(model)),
      ),
      g.name,
    ).toBe(true);
  }
});
test("generation, workshop, supporting equipment and wing rules apply independently", () => {
  const l = start().labs[0];
  const q = pilot.findIndex(
    (t, q) => t.year >= 2000 && requirement(l, q)?.base === 851,
  );
  const latest = unit(modelsByBase.get(851)!.at(-1)!);
  l.devices = [latest, unit(852)];
  expect(currentFor(l, q, unit(851))).toBe(false);
  expect(readyFor(l, q, latest)).toBe(true);
  l.devices[1].broken = true;
  expect(readyFor(l, q, latest)).toBe(false);
  l.institute.wings = [851];
  expect(wingOnline(l, 851)).toBe(true);
  expect(wingRate(l, q, 0)).toBe(1.1);
  const first = unit(10000);
  expect(ageFactor(first, 2026)).toBe(2);
  expect(serviceFee(first, yearEnd(2026))).toBeGreaterThan(
    serviceFee(first, 0),
  );
});
test("a shared booking occupies its family and delays measurements", () => {
  const w = start(),
    l = w.labs[0];
  l.openFields = disciplines.map((_, i) => i);
  const c = legalActions(projectView(w, 0)).find(
    (c) =>
      c.type === "open" &&
      c.d === -1 &&
      requirement(l, c.q!)?.access === "shared",
  )!;
  step(w, c);
  const r = requirement(l, c.q!)!;
  const other = pilot.findIndex(
    (_, q) =>
      q !== c.q &&
      requirement(l, q)?.base === r.base &&
      requirement(l, q)?.access === "shared",
  );
  expect(canShare(l, other)).toBe(false);
  for (let i = 0; i < r.wait; i++) step(w);
  expect(l.projects[0].effort).toBe(0);
  expect(l.projects[0].data).toHaveLength(0);
  l.projects[0].status = "paused";
  expect(canShare(l, other)).toBe(true);
});
test("extra devices do not add lottery entries, and a ready topic does not prevent investment", () => {
  const w = start(),
    l = w.labs[0];
  l.openFields = disciplines.map((_, i) => i);
  l.cash = 2e6;
  w.t = yearEnd(2000);
  l.devices = [unit(852), unit(10206), unit(10206)];
  const choices = [0, 1, 2].map((d) => ({ type: "open", q: 912, d, m: 0 }));
  expect(bestSetups(l, choices)).toEqual([choices[1]]);
  const v = projectView(w, 0);
  const actions = legalActions(v);
  expect(actions.some((c) => c.type === "open")).toBe(true);
  const buy = investment(v, actions, 0, 1)!;
  expect(buy.type).toBe("buy");
  expect(deviceCost(buy.i!, l, 2000)).toBeLessThan(l.cash);
});

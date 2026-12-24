import { expect, test } from "vitest";
import { disciplines, futureStart, pilot, researchQuestions } from "../packages/content";
import {
  facilities,
  routeStart,
  researchFacility,
  supportingTopics,
} from "../packages/content/routes";
import {
  requirement,
  createWorld,
  deviceCost,
  deviceSigma,
  deviceYear,
  fieldOf,
  fits,
  legalActions,
  marketInventory,
  opportunities,
  projectView,
  step,
  unlockYear,
  yearEnd,
  restore,
  serialize,
  validateCommand,
} from "../packages/engine";
import {modelsByBase} from "../packages/content/technology";
import { marketModels, suitableDevices } from "../apps/web/src/game/selectors";
import { fitReason } from "../apps/web/src/game/fitReason";

test("every new project is reachable with an on-sale facility, including rival labs", () => {
  const w = createWorld("routes", 1, true, true, [0]);
  const all = new Set(opportunities(yearEnd(2025), [], true));
  expect(futureStart - routeStart).toBe(710);
  expect(routeStart).toBe(912);
  for (const language of [0, 1]) {
    const prompts = pilot.slice(routeStart, futureStart).map(t =>
      researchQuestions[t.key].split("|")[language].split(" — ")[1]);
    expect(prompts.every(Boolean)).toBe(true);
    expect(new Set(prompts).size).toBeGreaterThan(60);
  }
  const covered = new Set<number>();
  for (let q = routeStart; q < futureStart; q++) {
    const t = pilot[q],
      f = researchFacility(q)!;
    expect(all.has(q), t.key).toBe(true);
    expect(
      researchQuestions[t.key].split("|").every((x) => x.endsWith("?")),
    ).toBe(true);
    expect(deviceYear(f.model)).toBeLessThanOrEqual(unlockYear(q, true));
    expect(deviceSigma(w.labs[0], f.model)).toBeGreaterThan(0);
    expect(deviceCost(f.model, w.labs[0], t.year)).toBeGreaterThan(0);
    expect(t.cost).toBeGreaterThanOrEqual(f.fee);
    for (const id of [t.requires, ...supportingTopics(q)])
      if (id >= 0) {
        expect(id).toBeLessThan(q);
        expect(unlockYear(id, true)).toBeLessThanOrEqual(unlockYear(q, true));
      }
  }
  for (const id of [0, 1])
    for (const f of facilities) {
      const lab = w.labs[id];
      lab.cash = 1000000;
      lab.openFields = disciplines.map((_, i) => i);
      w.t = yearEnd(2025);
      const model=modelsByBase.get(f.model)!.filter((i) => deviceYear(i) <= 2025).at(-1)!;
      lab.devices = [model,850].map((model,i)=>({ model, x: 1+i, y: 1, epoch: 0, broken: false }));
      const v = projectView(w, id);
      expect(marketModels(v)).toContain(model);
      const legal = legalActions(v);
      const local = new Set(
        legal
          .filter((c) => c.type === "open" && c.d === 0 && c.m === 0)
          .map((c) => c.q),
      );
      const shared = new Set(
        legal.filter((c) => c.type === "open" && c.d === -1).map((c) => c.q),
      );
      for (const q of v.available.filter((q) => researchFacility(q) === f)) {
        expect(local.has(q), pilot[q].key).toBe(true);
        expect(shared.has(q)).toBe(["theory","shared"].includes(requirement(lab,q)!.access));
        expect(suitableDevices(v, q, 0)).toContain(0);
        expect(
          fitReason(model, f.mode, disciplines[fieldOf(q, true)], 0, q).fits,
        ).toBe(true);
        expect(fits(f.model, f.mode, disciplines[fieldOf(q, true)], 1, q)).toBe(
          false,
        );
        covered.add(id * pilot.length + q);
      }
    }
  expect(covered.size).toBe(1420);
});

test("paid access, specialist hiring and subsequent commands replay", () => {
  const w = createWorld("routes", 1, true, true, [0]);
  const first = projectView(w, 0);
  const q = pilot.findIndex(
    (_, i) =>
      i >= routeStart &&
      researchFacility(i)?.fee &&
      unlockYear(i, true) === 1900 &&
      pilot[i].requires < 0,
  );
  expect(q).toBeGreaterThan(0);
  expect(first.available).not.toContain(q);
  const hire = legalActions(first).find(
    (c) =>
      c.type === "recruit" &&
      (() => {
        const copy = structuredClone(w);
        step(copy, c);
        return projectView(copy, 0).available.includes(q);
      })(),
  );
  expect(hire).toBeDefined();
  step(w, hire!);
  const v = projectView(w, 0);
  const start = legalActions(v).find(
    (c) => c.type === "open" && c.q === q && c.d === -1,
  )!;
  expect(start).toBeDefined();
  expect(validateCommand(v, { ...start, d: 0 })).toBe(false);
  const before = v.lab.cash;
  step(w, start);
  expect(before - w.labs[0].cash).toBe(pilot[q].cost);
  for (let i = 0; i < 12; i++) step(w);
  expect(restore(serialize(w))).toEqual(w);
});
test("laboratory equipment is gated by year", () => {
  const l = createWorld("facility", 1, true, true, [0]).labs[0];
  for (const f of facilities) {
    expect(marketInventory(l, f.since, true)).toContain(f.model);
    if (f.since > 1900)
      expect(marketInventory(l, f.since - 1, true)).not.toContain(f.model);
  }
});

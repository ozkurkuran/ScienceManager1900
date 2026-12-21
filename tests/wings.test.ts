import { expect, test } from "vitest";
import {
  createWorld,
  projectView,
  legalActions,
  restore,
  serialize,
  step,
  wingCost,
  wingWeeks,
  wingRate,
  wingSaving,
  topicSetup,
} from "../packages/engine";
import { facilities, researchFacility } from "../packages/content/routes";
import { pilot } from "../packages/content";
import { setupCost } from "../apps/web/src/game/selectors";

test("campus wing construction, payment, capacity, outages and save replay", () => {
  const w = createWorld("routes", 1, true, true, [1]);
  const l = w.labs[0];
  const view = () => projectView(w, 0);
  const actions = () =>
    legalActions(view()).filter((c) => c.type === "buildWing");
  const model = 859;
  expect(actions()).toHaveLength(0);
  step(w, { type: "buy", i: model });
  const cash = l.cash;
  const d = l.devices.findIndex((z) => z.model === model);
  const q = pilot.findIndex((_, i) => researchFacility(i)?.model === model);
  const base = setupCost(view(), q);
  expect(actions()).toEqual([{ type: "buildWing", i: model }]);
  step(w, actions()[0]);
  expect(l.cash).toBe(cash - wingCost(model));
  expect(actions()).toHaveLength(0);
  expect(restore(serialize(w))).toEqual(w);
  for (let i = 0; i < wingWeeks; i++) {
    expect(wingSaving(l, q)).toBe(0);
    step(w);
  }
  expect(l.institute.wings).toEqual([model]);
  expect(restore(serialize(w))).toEqual(w);
  expect(setupCost(view(), q)).toBe(base - 450);
  expect(wingRate(l, q, d)).toBe(1.1);
  expect(wingRate(l, q, -1)).toBe(1);
  l.devices[d].broken = true;
  expect(wingRate(l, q, d)).toBe(1);
  expect(setupCost(view(), q)).toBe(base);
  l.devices.push({ model: 850, x: 2, y: 2, epoch: 0, broken: false });
  expect(actions()).toHaveLength(0);
  l.institute.level++;
  expect(actions()).toEqual([{ type: "buildWing", i: 850 }]);
});

test("all facility savings apply once, never to unrelated research", () => {
  const l = createWorld("facilities", 1, true, true, [1]).labs[0];
  for (const f of facilities) {
    l.institute.wings = [f.model];
    l.devices = [{ model: f.model, x: 1, y: 1, broken: false, epoch: 0 }];
    pilot.forEach((_, q) => {
      const cost = topicSetup(true, q, true, 2026, l);
      expect(cost).toBeGreaterThanOrEqual(0);
      expect(topicSetup(true, q, true, 2026) - cost).toBe(
        researchFacility(q) === f ? f.fee : 0,
      );
    });
  }
});

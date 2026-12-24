import { expect, test } from "vitest";
import { createWorld, legalActions, projectView, step } from "../packages/engine";
import type { World } from "../packages/contracts";
import { SWAP_YEARS, TRIM_YEARS, planFor, trimAdvice } from "../apps/web/src/game/advice";
import { blockedByBudget, outOfTopics, unlockOptions } from "../apps/web/src/game/unlockTopics";
import { growthOptions } from "../apps/web/src/features/rescue/growth";

const look = (w: World) => {
  const v = projectView(w, 0);
  return { v, acts: legalActions(v) };
};
/** Three years of steady books, everyone but the founder's work decided by the test. */
function lab(staff: number[], cash: number, grant: number) {
  const w = createWorld("growth", 1, true, true, [0]);
  for (const i of staff) step(w, { type: "hire", i });
  const l = w.labs[0];
  w.t = 156;
  l.ledger.push([60, "grant", grant], [120, "grant", grant]);
  l.cash = cash;
  return w;
}
/** Puts every free person to work. */
function busy(w: World) {
  for (;;) {
    const open = look(w).acts.find((c) => c.type === "open");
    if (!open) return w;
    step(w, open);
  }
}

test("rich savings and waiting topics suggest one more researcher the budget carries", () => {
  const w = busy(lab([], 900_000, 150_000));
  const people = () => growthOptions(look(w).v, look(w).acts).filter((o) => o.kind === "person");
  // The only device is taken: a newcomer would have next to nothing to start.
  expect(people()).toEqual([]);
  const { devices } = w.labs[0];
  devices.push({ ...structuredClone(devices[0]), x: 1, broken: false });
  const { v, acts } = look(w);
  const person = growthOptions(v, acts).find((o) => o.kind === "person")!;
  expect(person).toBeDefined();
  expect(person.plan.cash).toBeGreaterThanOrEqual(2 * person.plan.cost);
  // The promise is kept: the newcomer can start work at once.
  step(w, person.command);
  expect(look(w).acts.some((c) => c.type === "open")).toBe(true);
  // Growing is not followed by the advice to shrink again.
  expect(trimAdvice(look(w).v, look(w).acts)).toBeNull();
});
test("no growth without savings, with idle staff or during a rescue", () => {
  const poor = look(busy(lab([], 150_000, 60_000)));
  expect(growthOptions(poor.v, poor.acts)).toEqual([]);
  const idle = look(lab([1], 900_000, 150_000));
  expect(growthOptions(idle.v, idle.acts).some((o) => o.kind === "person")).toBe(false);
  const w = busy(lab([], 900_000, 150_000));
  (w.labs[0].features ??= {}).rescue = { open: { since: w.t, due: w.t + 4, bridge: 0 } };
  const held = look(w);
  expect(growthOptions(held.v, held.acts)).toEqual([]);
});
test("a campus floor waits for a team and counts its upkeep", () => {
  const alone = look(busy(lab([], 900_000, 150_000)));
  expect(growthOptions(alone.v, alone.acts).some((o) => o.kind === "floor")).toBe(false);
  const { v, acts } = look(lab([1], 900_000, 150_000));
  const floor = growthOptions(v, acts).find((o) => o.kind === "floor")!;
  expect(floor.plan.cost).toBeGreaterThan(planFor(v, 0).cost);
  expect(floor.plan.cash).toBe(v.lab.cash - floor.cost);
});

test("a team without topics is offered a swap or a smaller team, whatever its savings", () => {
  expect(SWAP_YEARS).toBe(TRIM_YEARS);
  const w = lab([1, 2, 4], 0, 60_000);
  // Every topic at hand is done.
  const l = w.labs[0];
  const { v: first } = look(w);
  l.projects = first.available.map((q) => ({
    q, d: -1, team: [0], status: "published", data: [], j: 0, done: 0, needed: 0, effort: 0, started: 0,
  })) as unknown as typeof l.projects;
  let swaps = 0,
    trims = 0;
  for (let cash = 100_000; cash <= 900_000; cash += 25_000) {
    l.cash = cash;
    const { v, acts } = look(w);
    expect(outOfTopics(v, acts)).toBe(true);
    const options = unlockOptions(v, acts);
    const trim = trimAdvice(v, acts);
    swaps += Number(options.some((o) => o.replaces !== undefined));
    trims += Number(trim !== null);
    // The signing fee is the only sliver between the two rules; the dialog then lists cheaper ways.
    if (!options.length && trim === null) expect(blockedByBudget(v, acts)).toBe(true);
  }
  expect(swaps).toBeGreaterThan(0);
  expect(trims).toBeGreaterThan(0);
});

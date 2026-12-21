import { expect, test } from "vitest";
import {
  createWorld,
  step,
  projectView,
  legalActions,
  restore,
  serialize,
  fieldOf,
} from "../packages/engine";
import { rating } from "../apps/web/src/game/ratings";

test("protocols follow departments, support drafts and survive replay", () => {
  for (let i = 0; i < 5; i++) {
    const w = createWorld("1900", 1, true, true, [i]);
    const starts = legalActions(projectView(w, 0)).filter(
      (c) => c.type === "open",
    );
    expect(starts.every((c) => fieldOf(c.q!, true) === i)).toBe(true);
    for (const m of [2, 3]) expect(starts.some((c) => c.m === m)).toBe(true);
    const c = starts.find((c) => c.m === 3)!;
    step(w, { ...c, type: "draft" });
    step(w, c);
    expect(restore(serialize(w))).toEqual(w);
  }
});
test("fast and precision methods change actual work and reading scatter", () => {
  const values = [0, 2, 3].map((m) => {
    const w = createWorld("1900", 1, true, true);
    step(w, { type: "open", m, d: 0, q: 0 });
    step(w);
    const p = w.labs[0].projects[0],
      work = p.effort;
    while (!p.data.length && w.t < 30) step(w);
    return { work, s: p.data[0].s };
  });
  expect(values[1].work).toBeGreaterThan(values[0].work);
  expect(values[2].work).toBeLessThan(values[0].work);
  expect(values[1].s).toBeCloseTo(values[0].s * 1.14);
  expect(values[2].s).toBeCloseTo(values[0].s * 0.84);
});
test("weighted score caps each contribution", () => {
  expect(
    rating([
      ["a", 70, 2],
      ["b", 30, 0.5],
    ]),
  ).toBe(85);
});

import { expect, test } from "vitest";
import { createWorld, projectView, renewed, restore, serialize, setLegacy, step } from "../packages/engine";

const career = (weeks = 4) => {
  const w = createWorld("features", 1, true, true, [0]);
  for (let i = 0; i < weeks; i++) step(w);
  return w;
};

test("a new career uses the retention rules from its first week", () => {
  const w = career();
  expect(renewed(w)).toBe(true);
  expect(projectView(w, 0).renewed).toBe(true);
  expect(projectView(w, 1).renewed).toBe(false);
  expect(JSON.parse(serialize(w)).renewalStart).toBe(0);
});

test("a career saved before the rules uses them only for later commands", () => {
  const saved = JSON.parse(serialize(career()));
  delete saved.renewalStart;
  const w = restore(JSON.stringify(saved));
  expect(w.renewalStart).toBe(4);
  expect(renewed(w)).toBe(true);
  expect(renewed({ ...w, log: w.log.slice(0, 3) })).toBe(false);
  const again = serialize(w);
  expect(serialize(restore(again))).toBe(again);
});

test("the rules never touch simulations without a solo player", () => {
  expect(renewed(createWorld("ai", 0, true, true))).toBe(false);
  expect(renewed(createWorld("demo"))).toBe(false);
});

test("an inheritance is refused once the career has started", () => {
  expect(() => setLegacy(career(1), {} as never)).toThrow("Legacy");
});

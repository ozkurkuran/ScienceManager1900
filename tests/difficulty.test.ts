import { expect, test } from "vitest";
import {
  createWorld,
  DIFFICULTY,
  legalActions,
  projectView,
  restore,
  serialize,
  setDifficulty,
  step,
} from "../packages/engine";

const career = () => createWorld("level", 1, true, true, [0]);

test("normal careers carry no difficulty and replay unchanged", () => {
  const w = career();
  setDifficulty(w, 1);
  expect(w.difficulty).toBeUndefined();
  step(w, { type: "grant", i: 0 });
  const saved = serialize(w);
  expect(saved).not.toContain("difficulty");
  expect(serialize(restore(saved))).toBe(saved);
});

test("easy and hard change only the player's starting cash and survive reload", () => {
  const normal = career().labs[0].cash;
  for (const d of [0, 2] as const) {
    const w = career();
    setDifficulty(w, d);
    expect(w.labs[0].cash).toBe(Math.round(normal * DIFFICULTY[d].cash));
    expect(w.labs[0].ledger[0][2]).toBe(w.labs[0].cash);
    expect(w.labs[1].cash).toBe(normal);
    for (let i = 0; i < 6; i++) step(w);
    const saved = serialize(w);
    expect(JSON.parse(saved).difficulty).toBe(d);
    const back = restore(saved);
    expect(back.difficulty).toBe(d);
    expect(serialize(back)).toBe(saved);
  }
});

test("difficulty is fixed at the start and forged values are refused", () => {
  const w = career();
  step(w);
  expect(() => setDifficulty(w, 2)).toThrow();
  const saved = JSON.parse(serialize(career()));
  saved.difficulty = 1;
  expect(() => restore(JSON.stringify(saved))).toThrow();
});

test("grant applications are recorded with their outcome", () => {
  const w = career();
  const c = legalActions(projectView(w, 0)).find((k) => k.type === "grant")!;
  step(w, c);
  const [entry] = w.labs[0].applications!;
  expect(entry[0]).toBe(0);
  expect(entry[1]).toBe(c.i);
  const won = w.labs[0].ledger.find((r) => r[1] === "grant");
  expect(entry[2]).toBe(won ? won[2] : 0);
});

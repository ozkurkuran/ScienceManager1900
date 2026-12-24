import { expect, test } from "vitest";
import { createWorld, enableHistory, legalActions, projectView, restore, serialize, setScenario, step } from "../packages/engine";
import { RULES_ID, isCurrentRules, resume } from "../packages/engine/checkpoint";
import type { World } from "../packages/contracts";

/** A career that opens a project whenever it can. */
function play(w: World, weeks: number) {
  for (let i = 0; i < weeks; i++) {
    const open = legalActions(projectView(w, 0)).find((c) => c.type === "open");
    if (open) step(w, open);
    step(w);
  }
  return w;
}
function career(seed = "checkpoint") {
  const w = createWorld(seed, 1, true, true, [0]);
  setScenario(w, "standard");
  enableHistory(w);
  return w;
}

test("a stored world and the commands after it give the replayed career", () => {
  const w = play(career(), 60);
  const stored = structuredClone(w);
  play(w, 30);
  const save = serialize(w);
  const resumed = resume(stored, save)!;
  expect(resumed).toEqual(restore(save));
  // It also goes on in the same way.
  expect(serialize(play(resumed, 20))).toBe(serialize(play(w, 20)));
});

test("a stored world of another career, or from after the save, is not used", () => {
  const w = play(career(), 20);
  const save = serialize(w);
  expect(resume(play(career("other"), 10), save)).toBeUndefined();
  expect(resume(play(structuredClone(w), 1), save)).toBeUndefined();
  // Same seed, another decision along the way.
  const branch = career();
  step(branch, { type: "grant", i: 0 });
  expect(resume(branch, save)).toBeUndefined();
});

test("a save with another header or a command the rules reject is replayed instead", () => {
  const w = play(career(), 20);
  const save = JSON.parse(serialize(w));
  expect(resume(structuredClone(w), JSON.stringify({ ...save, difficulty: 2 }))).toBeUndefined();
  save.commands.push([0, { type: "open", q: 99999, d: -1, m: 0 }]);
  expect(resume(structuredClone(w), JSON.stringify(save))).toBeUndefined();
});

test("replaying reports its progress", () => {
  const save = serialize(play(career(), 150));
  const seen: number[] = [];
  restore(save, (done) => seen.push(done));
  expect(seen[0]).toBe(0);
  expect(seen.length).toBeGreaterThan(1);
  expect(seen).toEqual([...seen].sort((a, b) => a - b));
  expect(seen.at(-1)).toBeLessThan(1);
});

test("stored worlds are reused under the same rules only", () => {
  expect(isCurrentRules(RULES_ID)).toBe(true);
  expect(isCurrentRules("0000000000000000")).toBe(false);
  expect(isCurrentRules(undefined)).toBe(false);
});

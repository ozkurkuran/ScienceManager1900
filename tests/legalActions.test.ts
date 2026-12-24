import { expect, test } from "vitest";
import { createWorld, enableHistory, legalActions, projectView, setScenario, step, validateCommand } from "../packages/engine";

test("asking for one type of command lists exactly the commands of that type", () => {
  const w = createWorld("only", 1, true, true, [0]);
  setScenario(w, "standard");
  enableHistory(w);
  const met = new Set<string>();
  for (let year = 1900; year < 1925 && !w.labs[0].dead; year++) {
    const v = projectView(w, 0);
    const all = legalActions(v);
    for (const type of new Set([...met, ...all.map((c) => c.type)])) {
      const listed = all.filter((c) => c.type === type);
      expect(legalActions(v, true, false, false, type), type).toEqual(listed);
      if (met.has(type)) continue;
      met.add(type);
      // step() checks a command against a smaller view and must reach the same verdict.
      expect(validateCommand(v, listed[0]), type).toBe(true);
      expect(() => step(structuredClone(w), listed[0]), type).not.toThrow();
    }
    step(w, { type: "delegate", i: year, m: 0, x: 2, invest: 2 });
  }
  expect(met.size).toBeGreaterThan(40);
}, 30_000);

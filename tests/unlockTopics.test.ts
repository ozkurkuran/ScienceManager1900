import { expect, test } from "vitest";
import { createWorld, legalActions, projectView, step } from "../packages/engine";
import { nextStep } from "../apps/web/src/game/nextStep";
import { unlockOptions } from "../apps/web/src/game/unlockTopics";
import { ready } from "../apps/web/src/game/advance";
import type { World } from "../packages/contracts";

const look = (w: World) => {
  const v = projectView(w, 0);
  return { v, acts: legalActions(v) };
};
const startable = (w: World) =>
  new Set(look(w).acts.filter((c) => c.type === "open").map((c) => c.q)).size;

/** Plays the founder alone until the discipline has nothing left to start. */
function stuck(field: number) {
  const w = createWorld("1900", 1, true, true, [field]);
  for (let week = 0; week < 300; week++) {
    for (;;) {
      const { v, acts } = look(w);
      if (unlockOptions(v, acts).length) return w;
      const running = v.lab.projects.some((p) => p.status === "active");
      const next =
        acts.find((c) => ["repair", "revise", "grant"].includes(c.type)) ??
        acts.find((c) => c.type === "submit" && c.i === 0 && ready(v, v.lab.projects.find((p) => p.q === c.q)!)) ??
        (running ? undefined : acts.find((c) => c.type === "resume" || c.type === "open"));
      if (!next) break;
      step(w, next);
    }
    step(w);
  }
  throw Error("never ran out of topics");
}

test("an institute with startable topics gets no unlock advice", () => {
  const { v, acts } = look(createWorld("1900", 1, true, true, [0]));
  expect(unlockOptions(v, acts)).toEqual([]);
});

for (const field of [0, 1, 2, 3, 4])
  test("every option in a stuck career opens exactly the promised topics · field " + field, () => {
    const w = stuck(field);
    const { v, acts } = look(w);
    expect(startable(w)).toBe(0);
    expect(nextStep(v, acts)).toEqual({ kind: "unlock" });
    const options = unlockOptions(v, acts);
    expect(options.length).toBeLessThanOrEqual(4);
    for (const o of options) {
      const after = structuredClone(w);
      step(after, o.command);
      expect(startable(after)).toBe(o.topics);
      expect(w.labs[0].cash - after.labs[0].cash).toBe(o.cost);
    }
  });

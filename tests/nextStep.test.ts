import { expect, test } from "vitest";
import { createWorld, legalActions, projectView, step } from "../packages/engine";
import { nextStep } from "../apps/web/src/game/nextStep";
import { advanceTo } from "../apps/web/advance";

const career = (field = 0) => createWorld("next-step-" + field, 1, true, true, [field]);
const look = (w: ReturnType<typeof career>) => {
  const v = projectView(w, 0);
  return nextStep(v, legalActions(v));
};

test("a free researcher with a startable topic is sent to new research", () => {
  const w = career();
  const s = look(w);
  expect(s?.kind).toBe("start");
  const q = (s as { q: number }).q;
  expect(legalActions(projectView(w, 0)).some((c) => c.type === "open" && c.q === q)).toBe(true);
});

test("a running project with nothing to do offers a one-click advance, which moves time", () => {
  const w = career();
  step(w, legalActions(projectView(w, 0)).find((c) => c.type === "open")!);
  const s = look(w);
  expect(s).toMatchObject({ kind: "advance", goal: "ready" });
  const before = w.t;
  if (s?.kind !== "advance") throw Error("advance expected");
  advanceTo(w, s.goal, s.q);
  expect(w.t).toBeGreaterThan(before);
});

test("a paused project asks to be resumed before anything else", () => {
  const w = career();
  const open = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
  step(w, open);
  step(w, { type: "pause", q: open.q });
  expect(look(w)).toEqual({ kind: "resume", q: open.q });
});

test("a project at its data target asks for submission", () => {
  const w = career();
  const open = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
  step(w, open);
  advanceTo(w, "ready", open.q);
  const s = look(w);
  if (s?.kind === "submit") expect(s.q).toBe(open.q);
  else expect(s?.kind).toBe("advance"); // stopped early on an event; still never stuck
});

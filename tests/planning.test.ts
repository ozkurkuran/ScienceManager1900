import { expect, test } from "vitest";
import { b } from "../packages/content";
import {
  createWorld,
  step,
  legalActions,
  projectView,
  restore,
  serialize,
  reviewCriteria,
  plannedWeeks,
  budgetPreview,
} from "../packages/engine";
import {
  pendingDecisions,
  priorityChain,
} from "../apps/web/src/game/selectors";

const open = { type: "open", d: 0, m: 0, q: 0 };
const decisions = (w: ReturnType<typeof createWorld>) => {
  const v = projectView(w, 0);
  return pendingDecisions(v, legalActions(v));
};

test("original plan is seed blind, stays fixed and replays without stored timeline metadata", () => {
  const w = step(createWorld(), open);
  const original = w.timeline![0].estimates[0];
  expect(original).toBeGreaterThan(0);
  expect(step(createWorld("another"), open).timeline![0].estimates[0]).toBe(
    original,
  );
  step(w, { type: "hire", i: 1 });
  step(w, { type: "assign", i: 1, q: 0 });
  expect(plannedWeeks(false, 0, 0, [0, 1], 1, 2)).toBeLessThan(original);
  expect(serialize(w)).not.toContain("timeline");
  expect(restore(serialize(w)).timeline![0].estimates[0]).toBe(original);
});
test("breakdown is dated, replacement keeps the slot and restarts work", () => {
  const w = step(createWorld("fault0"), open);
  step(w);
  step(w);
  const fault = decisions(w).find((d) => d.kind === "broken")!;
  expect(fault.week).toBe(1);
  const replacement = fault.options.find((o) => o.id === "buy")!;
  const l = w.labs[0],
    cash = l.cash;
  step(w, replacement.command!);
  expect(l.cash).toBe(cash - b.cost[0]);
  expect(l.devices.length).toBe(2);
  expect(l.devices[0]).toMatchObject({ epoch: 1, broken: false, x: 1, y: 1 });
  expect(() => step(w, replacement.command!)).toThrow();
  step(w);
  expect(l.projects[0].data.length + l.projects[0].effort).toBeGreaterThan(0);
  expect(restore(serialize(w))).toEqual(w);
});
test("revisions can collect further evidence, without double booking", () => {
  const w = step(createWorld(), open);
  step(w);
  const p = w.labs[0].projects[0];
  expect(reviewCriteria(false, p, 2).requiresRevision).toBe(true);
  step(w, { type: "submit", q: 0, i: 2 });
  for (let i = 0; i < 7; i++) step(w);
  expect(decisions(w)[0].week).toBe(6);
  const resume = { type: "resume", q: 0 };
  const other = legalActions(projectView(w, 0)).find((c) => c.type === "open")!;
  step(w, other);
  expect(() => step(w, resume)).toThrow();
  step(w, { type: "cancel", q: other.q });
  const n = p.data.length;
  step(w, resume);
  expect(p.data.length).toBe(n);
  step(w, { type: "shared", q: 0 });
  step(w, { type: "submit", q: 0, i: 0 });
  step(w);
  step(w);
  expect(p.status).toBe("published");
  expect(restore(serialize(w))).toEqual(w);
});
test("only a delivered paper discloses the rival observation date", () => {
  const w = step(createWorld("1900", 2), open);
  step(w);
  step(w, { type: "submit", q: 0, i: 0 });
  for (let i = 0; i < 4; i++) {
    expect(priorityChain(projectView(w, 1), 0).observation).toBeNull();
    step(w);
  }
  expect(priorityChain(projectView(w, 1), 0).observation).toEqual({
    week: 1,
    holders: [0],
  });
  expect(projectView(w, 1).timeline?.estimates).toEqual({});
});
test("forecast reconciles year boundary and marks the first unfunded week", () => {
  const w = createWorld("budget", 1, true, true);
  w.t = 49;
  w.labs[0].cash = 400000;
  const projection = budgetPreview(projectView(w, 0));
  expect(projection.some((r) => r.levy > 0 && r.support > 0)).toBe(true);
  for (const row of projection) {
    step(w);
    expect(w.labs[0].cash).toBe(row.cash);
  }
  w.labs[0].cash = b.weekly * 4;
  step(w);
  step(w);
  expect(decisions(w).find((d) => d.kind === "lowCash")?.week).toBe(62);
  expect(budgetPreview(projectView(w, 0))).toHaveLength(3);
});
test("drafts tolerate missing equipment, stay private, and never override start requirements", () => {
  const w = createWorld("draft", 2);
  const draft = { type: "draft", q: 0, m: 1, d: -1 };
  const cash = w.labs[0].cash;
  step(w, draft);
  expect(w.labs[0].cash).toBe(cash);
  expect(projectView(w, 1).lab.drafts).toBeUndefined();
  expect(() => step(w, { ...draft, q: 99 })).toThrow();
  expect(() => step(w, { ...draft, d: 1 })).toThrow();
  expect(() => step(w, { ...draft, type: "open" })).toThrow();
  const copy = restore(serialize(w));
  expect(copy.labs[0].drafts?.[0]).toMatchObject({ m: 1, d: -1 });
  step(copy, { type: "discardDraft", q: 0 });
  expect(copy.labs[0].drafts?.[0]).toBeUndefined();
  step(w, { type: "buy", i: 3 });
  step(w, { type: "open", q: 0, m: 1, d: 2 });
  expect(w.labs[0].drafts?.[0]).toBeUndefined();
  expect(() => step(w, draft)).toThrow();
  expect(restore(serialize(w))).toEqual(w);
});

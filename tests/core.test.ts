import { expect, test } from "vitest";
import { evidence, date, threshold, score } from "../packages/engine/math";
test("calendar and opportunities", () => {
  expect(date(1)).toBe("1900-01-08");
  expect(threshold("a", 0, 1, 0)).toBeGreaterThan(0);
  expect(score(100, 100, 100, 100, 100)).toBe(100);
});
test("systematic floor and independent groups", () => {
  const a = Array(500).fill({ g: "a", s: 1, y: 1, t: 0 });
  expect(evidence(a).p).toBeLessThan(0.95);
  expect(evidence([...a, ...a.map((x) => ({ ...x, g: "b" }))]).strong).toBe(
    true,
  );
});
import {
  createWorld,
  step,
  serialize,
  restore,
  priority,
  projectView,
  legalActions,
  validateCommand,
  random,
} from "../packages/engine";
const open = { type: "open", q: 0, d: 0, m: 0 };
test("demo cycle and capacity", () => {
  const w = step(createWorld(), open),
    l = w.labs[0],
    p = l.projects[0];
  expect(legalActions(projectView(w, 0)).some((c) => c.type === "open")).toBe(
    false,
  );
  step(w, { type: "hire", i: 1 });
  expect(validateCommand(projectView(w, 0), { ...open, q: 2 })).toBe(false);
  expect(
    validateCommand(projectView(w, 0), { type: "move", d: 0, x: 3, y: 2 }),
  ).toBe(false);
  while (!p.data.length && w.t < 20) step(w);
  expect(p.effort).toBeGreaterThan(0);
  step(w, { type: "submit", q: 0, i: 2 });
  for (let i = 0; i < 5; i++) step(w);
  expect(p.status).toBe("revision");
  step(w, { type: "revise", q: 0 });
  for (let i = 0; i < 5; i++) step(w);
  expect(p.status).toBe("published");
  expect(projectView(w, 1).papers.some((r) => r.a === 0)).toBe(false);
  expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  expect(() => restore(serialize(w).replace("145000", "123"))).toThrow();
});
test("broken device prevents labor", () => {
  const w = step(createWorld(), open);
  w.labs[0].devices[0].broken = true;
  step(w);
  expect(w.labs[0].projects[0].effort).toBe(0);
});
test("shared precedence", () => {
  expect(
    priority(
      [0, 1, 2].map((a) => ({
        a,
        t: a === 2 ? 8 : 7,
        q: 0,
        j: 0,
        p: 0.99,
        groups: 2,
        refs: [],
        verification: false,
      })),
      0,
    ),
  ).toEqual([0, 1]);
});
test("different batching identical outcome", () => {
  const run = (n: number) => {
    const w = step(createWorld(), open);
    for (let i = 0; i < 32; i += n) for (let j = 0; j < n; j++) step(w);
    return serialize(w);
  };
  expect(run(1)).toBe(run(16));
  expect(run(4)).toBe(run(1));
});

import { autoWeek, noisy, decideAI } from "../packages/engine";
test("seeded addresses and observation thresholds", () => {
  expect(random("a", "u")).toBe(0.29666452447418123);
  expect(threshold("a", 0, 1, 0)).toBe(2074);
});
test("moving coil and calibration change readings, capacity released on dismissal", () => {
  const w = step(createWorld(), open);
  step(w, { type: "move", d: 1, x: 1, y: 2 });
  expect(noisy(w.labs[0], 0)).toBe(true);
  step(w);
  const p = w.labs[0].projects[0];
  expect(p.data[0].s).toBeCloseTo(1.548);
  step(w, { type: "calibrate", d: 0 });
  step(w);
  expect(evidence(p.data).groups).toBe(2);
  step(w, { type: "hire", i: 1 });
  step(w, { type: "assign", i: 1, q: 0 });
  expect(() => step(w, { type: "dismiss", i: 1 })).toThrow();
  step(w, { type: "remove", i: 1, q: 0 });
  step(w, { type: "dismiss", i: 1 });
  expect(w.labs[0].staff).toEqual([0]);
});
test("AI budget and accounting through end of career", () => {
  const w = createWorld("study-0", 0);
  for (let i = 0; i < 835; i++) autoWeek(w);
  expect(w.papers.length).toBeGreaterThan(4);
  for (const l of w.labs) {
    expect(l.ledger.reduce((sum, line) => sum + line[2], 0)).toBe(l.cash);
    expect(l.cash).toBeGreaterThanOrEqual(0);
    expect(l.devices.every((d) => d.epoch < 40)).toBe(true);
  }
});
test("late news and hidden actor state do not affect AI", () => {
  const w = createWorld("hidden", 2);
  step(w, open);
  step(w, { type: "shared", q: 0 });
  step(w, { type: "submit", q: 0, i: 0 });
  const v = projectView(w, 1);
  expect(v.lab.inbox).toHaveLength(1);
  expect(JSON.stringify(v)).not.toContain("hidden");
  const intent = decideAI(v, 0.5);
  w.labs[0].cash = 1;
  expect(decideAI(projectView(w, 1), 0.5)).toEqual(intent);
  step(w);
  expect(projectView(w, 1).lab.inbox.some((e) => e.kind === "notice")).toBe(
    true,
  );
});
test("game over blocks commands and restore rejects versions", () => {
  const w = createWorld();
  w.labs[0].cash = 0;
  step(w);
  expect(projectView(w, 0).over).toBe(true);
  expect(() => step(w)).toThrow();
  expect(() =>
    restore(serialize(createWorld()).replace("fiction-1", "unknown")),
  ).toThrow();
});
import { pilot, scienceKey } from "../packages/content";
test("science career saves the pack, pays setup once and permits desk research with broken equipment", () => {
  const w = createWorld("field", 1, true);
  const l = w.labs[0];
  const act = legalActions(projectView(w, 0)).find(
    (c) => c.type === "open" && pilot[c.q!].key === "BIO11",
  )!;
  expect(act.d).toBe(-1);
  const start = l.cash;
  step(w, act);
  expect(l.cash).toBe(start - pilot[act.q!].cost);
  expect(() => step(w, act)).toThrow();
  for (let i = 0; i < 15; i++) step(w);
  expect(serialize(restore(serialize(w)))).toBe(serialize(w));
  expect(() => restore(serialize(w).replace(scienceKey, "old"))).toThrow();
  l.devices.forEach((z) => (z.broken = true));
  const previous = l.projects[0].effort;
  step(w);
  expect(l.projects[0].effort).not.toBe(previous);
  expect(l.projects[0].data.length).toBeGreaterThan(0);
});
test("a qualifying paper unlocks a cross-discipline topic after delivery", () => {
  const w = createWorld("demo", 2, true);
  const parent = pilot.findIndex((x) => x.key === "MAT01"),
    child = pilot.findIndex((x) => x.key === "BIO10");
  w.papers.push({
    q: parent,
    a: 1,
    t: 0,
    j: 0,
    p: 0.96,
    refs: [],
    groups: 2,
    verification: false,
  });
  expect(projectView(w, 0).available).not.toContain(child);
  expect(projectView(w, 1).available).toContain(child);
  step(w);
  step(w);
  expect(projectView(w, 0).available).toContain(child);
});
import {
  yearEnd,
  lastWeek,
  unlockYear,
  researchRate,
  unexpected,
} from "../packages/engine";
import { timeline } from "../packages/content";
test("calendar and prerequisites, alternative path, reproducible events", () => {
  const w = createWorld("1900", 1, true, true);
  // Edition 2 careers date topics from the reports.
  const gate = (q: number) => unlockYear(q, true);
  expect(projectView(w, 0).available.every((q) => gate(q) === 1900)).toBe(true);
  expect(legalActions(projectView(w, 0)).some((c) => c.q === 14)).toBe(false);
  expect(researchRate(w.labs[0], 14, []).foundation).toBe(false);
  w.t = yearEnd(gate(14));
  expect(projectView(w, 0).available).not.toContain(14);
  w.t = yearEnd(gate(14) + 2);
  expect(projectView(w, 0).available).toContain(14);
  expect(projectView(w, 0).available).not.toContain(103);
  const sample = (s: string) =>
    Array.from({ length: 2000 }, (_, t) => unexpected(s, t, 0, 14));
  expect(new Set(sample("a")).size).toBe(3);
  expect(sample("a")).toEqual(sample("a"));
  expect(sample("a")).not.toEqual(sample("b"));
  expect(() =>
    step(createWorld(), { type: "delegate", i: 2026, m: 0 }),
  ).toThrow();
  expect(() => step(w, { type: "delegate", i: 2027, m: 0 })).toThrow();
});
test("delegation through 2026 conserves cash and replays at any year boundary", () => {
  const fresh = () => createWorld("study-0", 1, true, true, [0]);
  const end = { type: "delegate", i: 2026, m: 0 };
  const w = step(fresh(), { ...end, i: 2025 });
  expect(date(w.t)).toBe("2025-12-29");
  const latest = Math.max(...timeline.years);
  expect(latest).toBeLessThanOrEqual(2025);
  step(w, end);
  expect(date(w.t)).toBe("2026-12-28");
  expect(w.t).toBe(lastWeek);
  expect(projectView(w, 0).over).toBe(true);
  expect(w.papers.some((r) => unlockYear(r.q, true) >= 2021)).toBe(true);
  for (const l of w.labs)
    expect(l.ledger.reduce((n, x) => n + x[2], 0)).toBe(l.cash);
  expect(JSON.stringify(restore(serialize(w))) === JSON.stringify(w)).toBe(
    true,
  );
  expect(() => restore(serialize(w).replace("career-1", "career-0"))).toThrow();
  expect(
    JSON.stringify({ ...w, log: [] }) ===
      JSON.stringify({ ...step(fresh(), end), log: [] }),
  ).toBe(true);
  // Simulates the whole career several times; late careers now hold more papers.
}, 240000);
test("delegation respects its requested length and upper bound", () => {
  const w = createWorld("1900", 1, true, true);
  const base = { type: "delegate", i: 2026, m: 0, x: 1 };
  step(w, { ...base, n: 10 });
  expect(w.t).toBe(10);
  expect(() => step(w, { ...base, n: 521 })).toThrow();
  expect(() => step(w, { ...base, n: 0 })).toThrow();
  expect(JSON.stringify(restore(serialize(w))) === JSON.stringify(w)).toBe(
    true,
  );
});
import { identity, cleanName } from "../packages/engine";
test.each([true, false])("player names survive saves and reject malformed input (campaign %s)", (campaign) => {
  const w = createWorld("named", 1, campaign, campaign, campaign ? [1] : undefined);
  w.identity = identity({ lab: "  Ege Lab ", founder: "Deniz Yılmaz" });
  step(w);
  const back = restore(serialize(w));
  expect(back.identity).toEqual({ lab: "Ege Lab", founder: "Deniz Yılmaz" });
  expect(projectView(back, 0).identity?.lab).toBe("Ege Lab");
  expect(cleanName("\u0007")).toBeUndefined();
  expect(cleanName("x".repeat(41))).toBeUndefined();
  expect(() => identity({ lab: "", founder: "A" })).toThrow();
  expect(() => identity({ lab: "A", founder: "B", extra: 1 })).toThrow();
});

import { test, expect } from "vitest";
import {
  createWorld,
  step,
  restore,
  serialize,
  projectView,
  yearEnd,
  teamFactor,
  acceptance,
  legalActions,
  grid,
  upkeep,
  budgetPreview,
  fieldOf,
  jury,
  reviewRisk,
  paperPay,
  standings,
  lastWeek,
  economy,
  campusCosts,
  campusWeeks,
  growthRequirements,
  MAX_INSTITUTE_LEVEL,
} from "../packages/engine";
import { researchScale } from "../packages/engine/strategy";
import { b, pilot } from "../packages/content";
import { researchQuestions as questions } from "../packages/content";
import type { Paper } from "../packages/contracts";

const solo = (fields?: number[]) =>
  createWorld("1900", 1, true, true, fields);
const open = { type: "open", q: 0, m: 0, d: 0 };
test("construction costs and boundaries reconcile with the forecast, even after reload", () => {
  const w = step(solo(), { type: "expand" }),
    l = w.labs[0];
  expect(grid(l)).toBe(4);
  expect(() => step(w, { type: "expand" })).toThrow();
  const move = { type: "move", d: 0, x: 4, y: 4 };
  expect(() => step(w, move)).toThrow();
  const plan = budgetPreview(projectView(w, 0), 8);
  for (const row of plan) {
    step(w);
    expect(l.cash).toBe(row.cash);
  }
  expect(grid(l)).toBe(5);
  expect(upkeep(l)).toBe(65);
  step(w, move);
  step(w, { type: "expand" });
  for (let n = 0; n < 8; n++) step(w);
  expect(grid(l)).toBe(6);
  expect(() => step(w, { type: "expand" })).toThrow();
  expect(l.ledger.reduce((n, x) => n + x[2], 0)).toBe(l.cash);
  expect(restore(serialize(w))).toEqual(w);
});
test("stage 4 institute growth requires reputation, publications and cash, then unlocks 7x7 and +1 team limit", () => {
  const w = solo([0]);
  const l = w.labs[0];
  l.institute.level = 2;
  const before = researchScale(l).teamLimit;
  // Without reputation and published papers, stage 4 is locked even with plenty of cash.
  l.cash = 200000;
  expect(growthRequirements(l)?.scientificReady).toBe(false);
  expect(() => step(w, { type: "expand" })).toThrow();
  // Meet scientific conditions: rep >= 12 and 3 published papers.
  l.rep = 12;
  l.projects.push(
    { q: 0, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
    { q: 1, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
    { q: 2, m: 0, d: 0, team: [0], effort: 1, data: [], status: "published", due: 0, j: 0, revised: false },
  );
  const req = growthRequirements(l)!;
  expect(req.ready).toBe(true);
  expect(req.cost).toBe(campusCosts[2]);
  expect(req.weeks).toBe(campusWeeks[2]);
  const plan = budgetPreview(projectView(w, 0), req.weeks);
  step(w, { type: "expand" });
  expect(l.institute.construction).toBe(w.t + req.weeks);
  for (let n = 0; n < req.weeks; n++) step(w);
  expect(l.institute.level).toBe(MAX_INSTITUTE_LEVEL);
  expect(grid(l)).toBe(7);
  expect(upkeep(l)).toBe(275);
  expect(researchScale(l).teamLimit).toBe(before + 1);
  expect(growthRequirements(l)).toBeNull();
  expect(() => step(w, { type: "expand" })).toThrow();
  void plan;
});
test("skills affect effort and conference presentations credit the speaker and the institution separately", () => {
  const w = step(solo(), open),
    l = w.labs[0],
    s = l.institute!,
    p = s.people[0];
  const factor = teamFactor(l, [0], 0, true);
  step(w, { type: "train", i: 0 });
  expect(teamFactor(l, [0], 0, true)).toBeGreaterThan(factor);
  expect(() => step(w, { type: "train", i: 0 })).toThrow();
  step(w, { type: "shared", q: 0 });
  step(w, { type: "conference", i: 0 });
  expect(() => step(w, { type: "conference", i: 0 })).toThrow();
  for (let n = 0; n < 8; n++) step(w);
  expect(s.events[0].outcome).toBe("presented");
  expect(l.rep).toBe(1);
  expect(p.fame).toBe(3);
  expect(p.weeks).toBeGreaterThan(0);
});
test("correspondence resolves on arrival and partnerships expire", () => {
  const w = solo(),
    l = w.labs[0],
    s = l.institute!,
    letter = { type: "write", i: 0, d: 3 };
  const odds = acceptance(l, 1);
  step(w, letter);
  expect(() => step(w, letter)).toThrow();
  for (let n = 0; n < 4; n++) step(w);
  expect(s.events[0].outcome).toBeUndefined();
  step(w);
  expect(s.events[0].outcome).toBe("accepted");
  expect(acceptance(l, 1)).toBeGreaterThan(odds);
  for (let n = 0; n < 52; n++) step(w);
  expect(s.partners[3]).toBe(0);
  expect(restore(serialize(w))).toEqual(w);
});
test("jury waits for journal circulation, splits ties and pays once", () => {
  const w = solo();
  w.t = yearEnd(1900) - 1;
  const p: Paper = {
    q: 0,
    t: w.t - 2,
    a: 0,
    p: 0.98,
    groups: 2,
    j: 1,
    refs: [],
    verification: false,
    authors: [0],
  };
  w.papers = [p, { ...p, a: 2 }, { ...p, a: 1, j: 2, t: w.t }];
  expect(jury(w)).toEqual([]);
  step(w);
  const s = w.labs[0].institute!;
  expect(s.prizes.map((a) => a.money)).toEqual([
    economy.prize[0] / 2,
    economy.prize[0] / 2,
  ]);
  expect(s.people[0].awards).toBe(1);
  step(w);
  expect(s.people[0].awards).toBe(1);
  expect(standings(projectView(w, 0).papers).length).toBe(4);
});
test("funding cycles, rejection and cash guard do not force an insolvency outcome", () => {
  const w = solo(),
    l = w.labs[0];
  expect(acceptance(l, 0)).toBe(1);
  step(w, { type: "grant", i: 0 });
  expect(acceptance(l, 0)).toBeLessThan(1);
  // Edition 2: the 1930 Depression is tight, the stable year before is not.
  expect(acceptance(l, 1, yearEnd(1930))).toBeLessThan(
    acceptance(l, 1, yearEnd(1928)),
  );
  step(w, open);
  const p = l.projects[0];
  p.data = [{ g: "a", s: 0.8, y: 1, t: 0 }];
  const risk = reviewRisk(p, 0);
  expect(paperPay(p, 0, true)).toBeLessThan(b.royalty[0]);
  p.data.push({ g: "b", s: 0.1, y: 1, t: 0 });
  expect(reviewRisk(p, 0)).toBeLessThan(risk);
  l.cash = 20000;
  l.grants = [200, 200];
  step(w, { type: "delegate", i: 1901, m: 0, x: 1, y: 1 });
  expect(w.t).toBe(1);
  expect(l.dead).toBe(false);
});
test("long careers preserve former authors and report real rejections", () => {
  const w = step(createWorld("study-0", 1, true, true, [0]), { type: "delegate", i: 2026, m: 0, x: 1 });
  const s = w.labs[0].institute!;
  expect(w.t).toBe(lastWeek);
  expect(s.generation).toBe(4);
  expect(s.people[0].papers).toBeGreaterThan(0);
  expect(w.labs[0].inbox.some((e) => e.kind === "rejected")).toBe(true);
  expect([...s.people, ...Object.values(s.historical ?? {})].map((p) => p.awards).reduce((a, b) => a + b)).toBe(
    s.prizes.filter((p) => p.lab === 0).length,
  );
}, 180000);
test("each institute stays within the fields opened by its hires", () => {
  for (let field = 0; field < 5; field++) {
    const w = solo([field]);
    const v = projectView(w, 0);
    expect(v.available.length).toBeGreaterThan(0);
    expect(v.available.every((q) => fieldOf(q, true) === field)).toBe(true);
    expect(legalActions(v).some((c) => c.type === "open")).toBe(true);
    if (field !== 0) expect(() => step(w, open)).toThrow();
    expect(() =>
      step(w, { type: "delegate", i: 1905, m: 1 + ((field + 1) % 5) }),
    ).toThrow();
    step(w, { type: "delegate", i: 1908, m: 0 });
    for (const lab of w.labs)
      expect(lab.projects.every(p => lab.openFields!.includes(fieldOf(p.q, true)))).toBe(true);
    expect(
      w.papers.some((p) => p.a !== 0 && fieldOf(p.q, true) !== field),
    ).toBe(true);
    expect(restore(serialize(w)).departments).toEqual([field]);
  }
  for (const invalid of [[], [0, 0], [5], [-1]])
    expect(() => solo(invalid)).toThrow();
  expect(Object.keys(questions).sort()).toEqual(pilot.map((p) => p.key).sort());
  expect(Object.values(questions).every((q) => q.split("|").length === 2)).toBe(
    true,
  );
}, 60000);

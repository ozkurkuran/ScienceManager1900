import { expect, test } from "vitest";
import {
  createWorld,
  step,
  serialize,
  restore,
  member,
  teamFactor,
  fieldBonus,
  fieldPoints,
  weeksToSpecialize,
  learningRate,
  fieldWeeks,
  specialties,
  recordFieldWeek,
  coursesFor,
  academicWeek,
  yearEnd,
} from "../packages/engine";
import type { World } from "../packages/contracts";

const desk = (q: number) => ({ type: "open", q, d: -1, m: 0 });
function work(w: World, n: number) {
  for (let i = 0; i < n; i++) step(w);
}
test("weeks are earned by project and by person, even at maximum general skill", () => {
  const w = createWorld("experience", 1, true);
  const l = w.labs[0],
    s = l.institute!,
    founder = member(s, 0);
  expect(specialties(founder)).toEqual(["BIO"]);
  step(w, desk(11));
  work(w, 12);
  expect(fieldBonus(founder, 4)).toBe(0);
  const base = teamFactor(l, [0], 11, true);
  step(w);
  expect(fieldBonus(founder, 4)).toBe(4);
  expect(teamFactor(l, [0], 11, true) - base).toBeCloseTo(0.04);
  step(w, { type: "cancel", q: 11 });
  step(w, desk(9));
  work(w, 13);
  expect(fieldWeeks(founder, 4)).toBe(13);
  expect(fieldWeeks(founder, 3)).toBe(13);
  expect(fieldBonus(founder, 2)).toBe(0);
  work(w, 13);
  expect(fieldBonus(founder, 3)).toBe(9);
  expect(coursesFor(founder, 1910).some((e) => e.code === 2)).toBe(true);
  step(w, { type: "cancel", q: 9 });
  step(w, desk(11));
  work(w, 13);
  expect(specialties(founder)).toEqual(["BIO", "MED", "MAT"]);
  expect(founder.fieldWeeks).toEqual([0, 0, 0, 26, 26]);
  expect(restore(serialize(w))).toEqual(w);
  founder.skill = 20;
  for (let i = 0; i < 26; i++) recordFieldWeek(founder, 2);
  expect(specialties(founder)).toContain("CHE");
  expect(member(s, 1).fieldWeeks).toBeUndefined();
});
test("historical scientists keep native and earned fields without transferring experience to replacements", () => {
  const w = createWorld("experience", 1, true, true);
  const l = w.labs[0],
    s = l.institute!;
  step(w, { type: "recruit", i: 1, d: 190001 });
  const p = member(s, 1);
  step(w, desk(11));
  step(w, { type: "assign", q: 11, i: 1 - l.projects[0].team[0] });
  work(w, 26);
  expect(specialties(p)).toEqual(["PHY", "MAT"]);
  expect(fieldWeeks(member(s, 0), 4)).toBe(26);
  step(w, { type: "remove", q: 11, i: 1 });
  step(w);
  expect(fieldWeeks(p, 4)).toBe(26);
  expect(fieldWeeks(member(s, 0), 4)).toBe(27);
  expect(restore(serialize(w))).toEqual(w);
  w.t = yearEnd(1914) + 1;
  academicWeek(w, l, () => {});
  expect(member(s, 1).fieldWeeks).toBeUndefined();
  expect(s.historical![p.id].fieldWeeks).toEqual(p.fieldWeeks);
});
test("idle and blocked weeks do not count", () => {
  const w = createWorld("experience", 1, true),
    l = w.labs[0];
  step(w);
  step(w, { type: "open", q: 0, d: 0, m: 0 });
  l.devices[0].broken = true;
  step(w);
  expect(member(l.institute!, 0).fieldWeeks).toBeUndefined();
});
test("trait, skill and model each change learning without rewriting prior work", () => {
  const w = createWorld("personal", 1, true),
    p = member(w.labs[0].institute!, 0);
  const analytical = { ...p, trait: 0 },
    meticulous = { ...p, trait: 1 };
  expect(weeksToSpecialize(analytical, 4)).toBeLessThan(
    weeksToSpecialize(meticulous, 4),
  );
  expect(weeksToSpecialize(meticulous, 2)).toBeLessThan(
    weeksToSpecialize(analytical, 2),
  );
  expect(weeksToSpecialize({ ...p, skill: 18 }, 4)).toBeLessThan(
    weeksToSpecialize(p, 4),
  );
  expect(weeksToSpecialize({ ...p, model: 2 }, 4)).toBeGreaterThan(
    weeksToSpecialize({ ...p, model: 16 }, 4),
  );
  step(w, desk(11));
  work(w, 5);
  const earned = fieldPoints(p, 4),
    before = weeksToSpecialize(p, 4);
  step(w, { type: "study", i: 0, d: 1 });
  expect(fieldPoints(p, 4)).toBe(earned);
  const after = weeksToSpecialize(p, 4);
  expect(after).toBeLessThan(before);
  const original = serialize(w);
  expect(weeksToSpecialize(p, 4)).toBe(after);
  expect(serialize(w)).toBe(original);
  work(w, after - 1);
  expect(fieldBonus(p, 4)).toBe(4);
  step(w);
  expect(fieldBonus(p, 4)).toBe(9);
  expect(weeksToSpecialize(p, 4)).toBe(0);
  step(w, { type: "study", i: 0, d: 4 });
  expect(fieldBonus(p, 4)).toBe(9);
  expect(restore(serialize(w))).toEqual(w);
});
test("changing EDU models at maximum skill preserves points and changes only future weeks", () => {
  const w = createWorld("cap", 1, true),
    p = member(w.labs[0].institute!, 0);
  p.skill = 20;
  step(w, desk(11));
  step(w, { type: "study", i: 0, d: 1 });
  work(w, 14);
  const points = fieldPoints(p, 4),
    rate = learningRate(p, 4);
  expect(() => step(w, { type: "study", i: 0, d: 1 })).toThrow();
  step(w, { type: "study", i: 0, d: 4 });
  expect(p.skill).toBe(20);
  expect(fieldPoints(p, 4)).toBe(points);
  expect(learningRate(p, 4)).not.toBe(rate);
  step(w);
  expect(fieldPoints(p, 4)).toBe(points + learningRate(p, 4));
});

import { expect, test } from "vitest";
import {
  createWorld,
  legalActions,
  projectView,
  step,
  restore,
  serialize,
  yearEnd,
  historicalProfiles,
  models,
  scientistName,
  member,
  teamFactor,
  workWeek,
  signingCost,
  scientistById,
  credit,
  academicWeek,
  validateCommand,
  profileFor,
  fieldOf,
  researchRate,
  researchScale,
  grantAmount,
  precision,
  kinship,
  kinshipNoise,
  kinshipSpeed,
} from "../packages/engine";
import { fields, pilot } from "../packages/content";

const career = (departments?: number[]) =>
  createWorld("historical", 1, true, true, departments);
const actions = (w: ReturnType<typeof career>) =>
  legalActions(projectView(w, 0));
const einstein = { type: "recruit", i: 1, d: 190001 };
const humboldt = { type: "study", i: 1, d: 1 };
test("every playable report has a unique identity and is offered in the relevant disciplines", () => {
  expect(new Set(historicalProfiles.map((p) => p.id)).size).toBe(
    historicalProfiles.length,
  );
  for (const p of historicalProfiles.filter((p) => p.start >= 1900)) {
    // Field-report researchers start in no founding field; any career hires them.
    const home = p.fields.filter((f) => fields.includes(f)).at(-1);
    const w = career([home ? fields.indexOf(home) : 0]);
    w.t = yearEnd(p.start - 1) + 1;
    if (p.start > 2026) w.future = true;
    expect(actions(w)).toContainEqual({ ...einstein, d: p.id });
  }
  expect(actions(career([1]))).toContainEqual(einstein);
  expect(
    actions(createWorld("demo")).some((c) =>
      ["study", "recruit"].includes(c.type),
    ),
  ).toBe(false);
});
test("recruitment, training, work and identity survive replay", () => {
  const w = restore(serialize(career([0]))),
    l = w.labs[0],
    s = l.institute!;
  const before = l.cash;
  step(w, einstein);
  const p = member(s, 1);
  expect(scientistName(p.id)).toBe("Albert Einstein");
  expect(l.cash).toBe(before - signingCost(1, p.id));
  expect(actions(w).some((c) => c.type === "recruit" && c.d === p.id)).toBe(
    false,
  );
  const factor = teamFactor(l, [1], 0, true);
  step(w, humboldt);
  expect(p.skill).toBe(profileFor(p.id)!.skill + 3);
  expect(teamFactor(l, [1], 0, true)).toBeGreaterThan(factor);
  expect(l.cash).toBe(before - signingCost(1, p.id) - models[0].fee);
  expect(() => step(w, humboldt)).toThrow();
  expect(() => step(w, { type: "train", i: 1 })).toThrow();
  step(w, { type: "open", q: 0, m: 0, d: 0 });
  expect(l.projects[0].team).toEqual([1]);
  step(w);
  expect(p.progress).toBe(1);
  expect(restore(serialize(w))).toEqual(w);
});
test("budget, date, post capacity, dismissal and former author credit are enforced", () => {
  const w = career(),
    l = w.labs[0],
    s = l.institute!;
  const money = l.cash;
  l.cash = 1;
  expect(() => step(w, einstein)).toThrow();
  expect(() => step(w, { ...humboldt, i: 0 })).toThrow();
  l.cash = money;
  expect(() => step(w, { ...einstein, d: 202101 })).toThrow();
  step(w, einstein);
  const original = member(s, 1);
  step(w, { type: "dismiss", i: 1 });
  expect(actions(w)).not.toContainEqual(einstein);
  for (let i = 1; i <= 6; i++) step(w, { type: "hire", i });
  expect(actions(w).some((c) => c.type === "recruit")).toBe(false);
  expect(member(s, 1).id).not.toBe(original.id);
  expect(restore(serialize(w))).toEqual(w);
  const w2 = step(career(), einstein),
    lab = w2.labs[0],
    inst = lab.institute!;
  step(w2, { type: "open", q: 0, m: 0, d: 0 });
  const project = lab.projects[0];
  project.authors = [einstein.d];
  w2.t = yearEnd(1914) + 1;
  academicWeek(w2, lab, () => {});
  expect(member(inst, 1).id).toBe(1);
  expect(lab.staff).toContain(1);
  credit(lab, project, true);
  expect(scientistById(inst, einstein.d).citations).toBe(1);
  expect(member(inst, 1).citations).toBe(0);
  expect(validateCommand(projectView(w2, 0), einstein)).toBe(false);
});
test("EDU models open by year and discipline, alter progression and respect the skill cap", () => {
  const w = career([3]),
    p = member(w.labs[0].institute!, 0);
  const medical = { type: "study", i: 0, d: 2 };
  expect(actions(w)).not.toContainEqual(medical);
  w.t = yearEnd(1909) + 1;
  expect(actions(w)).toContainEqual(medical);
  const physics = career([0]);
  physics.t = w.t;
  expect(actions(physics)).not.toContainEqual(medical);
  step(w, medical);
  expect(p.training - w.t).toBe(models[1].cooldown);
  const skill = p.skill;
  for (let j = 1; j < models[1].workWeeks; j++) workWeek(p);
  expect(p.skill).toBe(skill);
  workWeek(p);
  expect(p.skill).toBe(skill + 1);
  for (let j = 0; j < 300; j++) workWeek(p);
  expect(p.skill).toBe(20);
  expect(models).toHaveLength(16);
});
test("only hired specialties open, permanently, across all founding fields", () => {
  for (const [hire, added] of [
    [einstein, [0]],
    [{ type: "hire", i: 1 }, [2]],
    [{ ...einstein, d: 190003 }, [0, 2]],
  ] as const) {
    for (let origin = 0; origin < fields.length; origin++) {
      const initial = career([origin]);
      expect(member(initial.labs[0].institute!, 0).specialty).toBe(origin);
      step(initial, hire);
      const expected = [...new Set([origin, ...added])];
      expect(projectView(initial, 0).departments).toEqual(expected);
      expect(initial.departments).toEqual([origin]);
      for (let field = 0; field < fields.length; field++) {
        const w = restore(serialize(initial));
        // A hire unlocks physics, but the lab may still need optical equipment.
        if (field === 0 && expected.includes(field) &&
            !w.labs[0].devices.some((z) => z.model === 0))
          step(w, { type: "buy", i: 0 });
        const open = actions(w).find(
          (c) => c.type === "open" && fieldOf(c.q!, true) === field,
        );
        expect(
          validateCommand(projectView(w, 0), {
            type: "delegate",
            i: 1901,
            m: field + 1,
          }),
        ).toBe(expected.includes(field));
        if (!expected.includes(field)) {
          expect(open).toBeUndefined();
          continue;
        }
        expect(open).toBeDefined();
        step(w, open!);
        step(w, { type: "assign", q: open!.q, i: 1 - w.labs[0].projects[0].team[0] });
        step(w);
        expect(member(w.labs[0].institute!, 1).weeks).toBe(1);
        expect(restore(serialize(w))).toEqual(w);
      }
      step(initial, { type: "dismiss", i: 1 });
      expect(projectView(restore(serialize(initial)), 0).departments).toEqual(
        expected,
      );
    }
  }
});

test("focus depends on projects, expansion rewards distinct published fields", () => {
  const w = career([0]),
    l = w.labs[0];
  for (const i of [1, 2, 3]) step(w, { type: "hire", i });
  step(w, { type: "open", q: 0, m: 0, d: 0 });
  for (const i of [1, 2]) step(w, { type: "assign", q: 0, i });
  const fourth = { type: "assign", q: 0, i: 3 };
  expect(actions(w)).not.toContainEqual(fourth);
  const base = grantAmount(l, 0);
  const rate = researchRate(l, 0, []).percent;
  const noise = precision(l, l.projects[0]);
  const other = {
    ...l.projects[0],
    q: pilot.findIndex((t) => t.key.startsWith("CHE")),
    status: "review",
  };
  l.projects.push(other);
  // Chemistry sits halfway to physics (affinity 0.5): part of the edge remains.
  expect(rate).toBeCloseTo(
    (researchRate(l, 0, []).percent * 1.15) / kinshipSpeed(kinship(l, "PHY")),
  );
  expect(noise).toBeCloseTo(
    (precision(l, l.projects[0]) * 0.9) / kinshipNoise(kinship(l, "PHY")),
  );
  other.status = "published";
  // Edition 2 grants also scale with the fields in use (see edition.ts),
  // so compare the breadth factor itself.
  expect(researchScale(l).grantFactor).toBe(1);
  expect(grantAmount(l, 0)).toBeGreaterThanOrEqual(base);
  for (const code of ["MAT", "MAT"]) {
    l.projects.push({
      ...other,
      q: pilot.findIndex((t) => t.key.startsWith(code)),
    });
  }
  expect(researchScale(l)).toEqual({ teamLimit: 4, grantFactor: 1.1 });
  step(w, fourth);
  const amount = grantAmount(l, 0);
  expect(amount).toBeGreaterThan(base * 1.1 - 1);
  const cash = l.cash;
  step(w, { type: "grant", i: 0 });
  expect(l.cash - cash).toBe(amount);
});
